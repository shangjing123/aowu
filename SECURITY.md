# Security · 安全反馈

For a sensitive issue, use [GitHub private vulnerability reporting](https://github.com/shangjing123/aowu/security/advisories/new). Share affected versions, a minimal reproduction with synthetic data and the expected outcome. Please do not post keys, private photos, medical history or raw browser exports in a public issue.

- Use `.env.local` outside `docs/` for your own provider. Keep the file readable only by your user. The committed example must stay empty. Never put secrets in JavaScript, URLs, screenshots or the Pages deployment.
- The local server binds to IPv4 loopback and accepts the voice action only from its own origin. Use it on a trusted computer. Do not tunnel it to the public internet.
- Only choose a trusted HTTPS chat-completions URL. Delete or rotate a leaked credential at the provider before cleaning up local copies.

安全问题请使用上方的私密报告入口。公开问题区请使用示例数据。发现密钥泄露时，先在服务商处撤销或轮换该密钥。
