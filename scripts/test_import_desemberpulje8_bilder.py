import hashlib
import unittest
from import_desemberpulje8_bilder import checksum_matches

class ChecksumTest(unittest.TestCase):
    def setUp(self):
        self.sha=hashlib.sha1(b"sample image bytes").hexdigest()
    def test_hex_digest(self):
        self.assertTrue(checksum_matches(self.sha,self.sha))
    def test_uppercase(self):
        self.assertTrue(checksum_matches(self.sha.upper(),self.sha))
    def test_different_bytes(self):
        self.assertFalse(checksum_matches(self.sha,hashlib.sha1(b"wrong").hexdigest()))
    def test_base36_rejected(self):
        self.assertFalse(checksum_matches("z"*31,self.sha))
    def test_missing_digest(self):
        self.assertFalse(checksum_matches(None,self.sha))
    def test_truncated_digest(self):
        self.assertFalse(checksum_matches(self.sha[:-1],self.sha))

if __name__=="__main__":
    unittest.main()
