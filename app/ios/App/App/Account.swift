import AuthenticationServices
import Capacitor
import CryptoKit
import UIKit
import WebKit

// The game's own view: adds the sign-in plugin below.
class GameViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(AccountPlugin())
        webView?.isOpaque = false
        webView?.backgroundColor = UIColor(red: 0x1d / 255, green: 0x14 / 255, blue: 0x26 / 255, alpha: 1)
        #if DEBUG
        selfTest()
        #endif
    }

    #if DEBUG
    // Only in test builds: runs a script inside the game and writes down what came back. See .github/workflows/ios.yml
    private func selfTest() {
        let env = ProcessInfo.processInfo.environment
        guard let script = env["SELFTEST"], let out = env["SELFTEST_OUT"],
              let js = try? String(contentsOfFile: script, encoding: .utf8) else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 2) { [weak self] in
            self?.webView?.callAsyncJavaScript(js, arguments: [:], in: nil, in: .page) { result in
                var text = ""
                switch result {
                case .success(let value): text = "\(value)"
                case .failure(let error): text = "FAIL script \(error)"
                }
                try? text.write(toFile: out, atomically: true, encoding: .utf8)
            }
        }
    }
    #endif
}

// Sign in with Apple and Google using the phone's own windows. Both hand {idToken, nonce, code} to js/online.js.
@objc(AccountPlugin)
class AccountPlugin: CAPPlugin, CAPBridgedPlugin, ASAuthorizationControllerDelegate,
    ASAuthorizationControllerPresentationContextProviding, ASWebAuthenticationPresentationContextProviding {
    let identifier = "AccountPlugin"
    let jsName = "Account"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "apple", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "google", returnType: CAPPluginReturnPromise)
    ]
    private var waiting: CAPPluginCall?
    private var nonce = ""
    private var session: ASWebAuthenticationSession?

    private func window() -> UIWindow { bridge?.viewController?.view.window ?? UIWindow() }
    func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor { window() }
    func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor { window() }

    private func random() -> String {
        var bytes = [UInt8](repeating: 0, count: 32)
        let status = SecRandomCopyBytes(kSecRandomDefault, bytes.count, &bytes)
        precondition(status == errSecSuccess)
        return base64url(Data(bytes))
    }
    private func base64url(_ data: Data) -> String {
        data.base64EncodedString().replacingOccurrences(of: "+", with: "-")
            .replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }

    // MARK: Apple
    @objc func apple(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard self.waiting == nil else { call.reject("signin-cancel", "signin-cancel"); return }
            self.waiting = call
            self.nonce = self.random()
            let request = ASAuthorizationAppleIDProvider().createRequest()
            request.requestedScopes = [.email]
            request.nonce = SHA256.hash(data: Data(self.nonce.utf8)).map { String(format: "%02x", $0) }.joined()
            let controller = ASAuthorizationController(authorizationRequests: [request])
            controller.delegate = self
            controller.presentationContextProvider = self
            controller.performRequests()
        }
    }

    func authorizationController(controller: ASAuthorizationController,
                                 didCompleteWithAuthorization authorization: ASAuthorization) {
        let call = waiting
        waiting = nil
        guard let credential = authorization.credential as? ASAuthorizationAppleIDCredential,
              let data = credential.identityToken, let token = String(data: data, encoding: .utf8) else {
            call?.reject("Apple gave no sign-in token")
            return
        }
        let code = credential.authorizationCode.flatMap { String(data: $0, encoding: .utf8) } ?? ""
        call?.resolve(["idToken": token, "nonce": nonce, "code": code])
    }

    func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        let call = waiting
        waiting = nil
        if (error as? ASAuthorizationError)?.code == .canceled {
            call?.reject("signin-cancel", "signin-cancel")
        } else {
            call?.reject(error.localizedDescription)
        }
    }

    // MARK: Google (opens Google's page in a secure system window, never inside the game)
    @objc func google(_ call: CAPPluginCall) {
        guard let client = call.getString("client"), client.hasSuffix(".apps.googleusercontent.com") else {
            call.reject("Google sign-in is not set up")
            return
        }
        let scheme = "com.googleusercontent.apps." + client.replacingOccurrences(of: ".apps.googleusercontent.com", with: "")
        let redirect = scheme + ":/oauth2redirect"
        let verifier = random()
        let state = random()
        var page = URLComponents(string: "https://accounts.google.com/o/oauth2/v2/auth")!
        page.queryItems = [
            URLQueryItem(name: "client_id", value: client),
            URLQueryItem(name: "redirect_uri", value: redirect),
            URLQueryItem(name: "response_type", value: "code"),
            URLQueryItem(name: "scope", value: "openid email"),
            URLQueryItem(name: "state", value: state),
            URLQueryItem(name: "code_challenge", value: base64url(Data(SHA256.hash(data: Data(verifier.utf8))))),
            URLQueryItem(name: "code_challenge_method", value: "S256")
        ]
        DispatchQueue.main.async {
            let session = ASWebAuthenticationSession(url: page.url!, callbackURLScheme: scheme) { url, error in
                self.session = nil
                guard let url else {
                    let gone = (error as? ASWebAuthenticationSessionError)?.code == .canceledLogin
                    call.reject(gone ? "signin-cancel" : "Google sign-in did not finish", gone ? "signin-cancel" : nil)
                    return
                }
                let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems ?? []
                guard items.first(where: { $0.name == "state" })?.value == state,
                      let code = items.first(where: { $0.name == "code" })?.value else {
                    call.reject("signin-cancel", "signin-cancel")
                    return
                }
                self.trade(code, client: client, redirect: redirect, verifier: verifier, call: call)
            }
            session.presentationContextProvider = self
            self.session = session
            if !session.start() { call.reject("Could not open Google") }
        }
    }

    private func trade(_ code: String, client: String, redirect: String, verifier: String, call: CAPPluginCall) {
        var form = URLComponents()
        form.queryItems = [
            URLQueryItem(name: "client_id", value: client),
            URLQueryItem(name: "code", value: code),
            URLQueryItem(name: "code_verifier", value: verifier),
            URLQueryItem(name: "grant_type", value: "authorization_code"),
            URLQueryItem(name: "redirect_uri", value: redirect)
        ]
        var request = URLRequest(url: URL(string: "https://oauth2.googleapis.com/token")!)
        request.httpMethod = "POST"
        request.setValue("application/x-www-form-urlencoded", forHTTPHeaderField: "Content-Type")
        request.httpBody = form.percentEncodedQuery?.replacingOccurrences(of: "+", with: "%2B").data(using: .utf8)
        URLSession.shared.dataTask(with: request) { data, _, error in
            let json = data.flatMap { try? JSONSerialization.jsonObject(with: $0) } as? [String: Any]
            if let token = json?["id_token"] as? String {
                call.resolve(["idToken": token, "nonce": "", "code": ""])
            } else {
                call.reject(error == nil ? "Google sign-in did not finish" : "network error")
            }
        }.resume()
    }
}
