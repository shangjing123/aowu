"""No provider account or live network calls are required."""
import io
import json
from pathlib import Path
import sys
import tempfile
from unittest import TestCase, mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from voice import config, generate, NoRedirect, PROMPT


class VoiceTests(TestCase):
    def setUp(self):
        self.args = ('https://provider.invalid/v1/chat/completions', 'model-id', 'mock-value')

    def test_missing_and_local_config(self):
        with tempfile.TemporaryDirectory() as directory, mock.patch.dict('os.environ', {}, clear=True):
            p = Path(directory)/'.env.local'
            self.assertEqual(config(p), ('', '', ''))
            p.write_text('# empty comment\nAOWU_API_KEY=example=one\nOTHER=value\n')
            self.assertEqual(config(p), ('', '', 'example=one'))

    def test_plaintext_and_query_refused(self):
        client = mock.Mock()
        for url in ('http://provider.invalid/v1/chat/completions', self.args[0]+'?x=y', '', 'https://provider.invalid/'):
            with self.assertRaises(ValueError):
                generate((url, *self.args[1:]), client)
        client.open.assert_not_called()
        self.assertIsNone(NoRedirect().redirect_request())

    def test_single_fixed_message(self):
        client = mock.Mock()
        line = '我给你留了半边沙发。'
        client.open.return_value = io.BytesIO(json.dumps({'choices':[{'message':{'content':line}}]}).encode())
        self.assertEqual(generate(self.args, client), line)
        req = client.open.call_args.args[0]
        self.assertEqual(req.get_header('Authorization'), 'Bearer mock-value')
        self.assertEqual(req.full_url, self.args[0])
        self.assertEqual(json.loads(req.data), {'model':'model-id', 'messages':[{'role':'user','content':PROMPT}]})

    def test_unusable_reply_is_discarded(self):
        for value in ('', 'X'*100, self.args[2], None):
            client = mock.Mock()
            client.open.return_value = io.BytesIO(json.dumps({'choices':[{'message':{'content':value}}]}).encode())
            with self.assertRaises(ValueError):
                generate(self.args, client)

