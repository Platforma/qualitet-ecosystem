import json
import pathlib
import unittest

ROOT = pathlib.Path(__file__).parent
REALM = json.loads((ROOT / "realm.json").read_text())

class RealmTests(unittest.TestCase):
    def test_owner_disabled(self):
        owner, = REALM["users"]
        self.assertFalse(owner["enabled"])
        self.assertFalse(owner["emailVerified"])
        self.assertNotIn("credentials", owner)
        self.assertEqual(owner["realmRoles"], ["OWNER"])
    def test_clients(self):
        self.assertEqual(len(REALM["clients"]), 2)
        for client in REALM["clients"]:
            self.assertFalse(client["publicClient"])
            self.assertFalse(client["directAccessGrantsEnabled"])
            self.assertFalse(client["implicitFlowEnabled"])
            self.assertEqual(client["attributes"]["pkce.code.challenge.method"], "S256")
            self.assertTrue(client["secret"].startswith("${"))
            for uri in client["redirectUris"]:
                self.assertTrue(uri.startswith("https://"))
                self.assertNotIn("*", uri)
    def test_mfa(self):
        flows = {f["alias"]: f for f in REALM["authenticationFlows"]}
        self.assertEqual(REALM["browserFlow"], "qualitet-browser")
        self.assertTrue(any(e.get("flowAlias") == "qualitet-second-factor" and e["requirement"] == "REQUIRED" for e in flows["qualitet-owner-form"]["authenticationExecutions"]))
        self.assertEqual({e["authenticator"] for e in flows["qualitet-second-factor"]["authenticationExecutions"]}, {"auth-otp-form", "auth-recovery-authn-code-form"})
        self.assertTrue(REALM["bruteForceProtected"])
        self.assertFalse(REALM["registrationAllowed"])
    def test_recovery(self):
        self.assertTrue(REALM["resetPasswordAllowed"])
        self.assertTrue(REALM["verifyEmail"])
        self.assertEqual(REALM["smtpServer"]["starttls"], "true")
        self.assertEqual(REALM["smtpServer"]["password"], "${SMTP_PASSWORD}")

if __name__ == "__main__":
    unittest.main()
