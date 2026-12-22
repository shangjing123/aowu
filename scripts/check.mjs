import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'

// GitHub Pages 直接发布 docs。拒绝密钥文件、软链接及绝对本机路径。
function check(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    assert(!entry.isSymbolicLink() && !/^\.env|\.(pem|key|p12|local\.json)$/i.test(entry.name), path)
    if (entry.isDirectory()) check(path)
    else if (!path.includes('vendor') && /\.(js|css|html|md)$/.test(path)) {
      if (path.endsWith('.js')) execFileSync(process.execPath, ['--check', path])
      assert(!/(?:\/Users\/|AOWU_API_KEY\s*=\s*\S+|(?:ghp_|github_pat_|sk-)[a-z0-9_-]{24,})/i.test(readFileSync(path, 'utf8')), path)
    }
  }
}
check('docs')

