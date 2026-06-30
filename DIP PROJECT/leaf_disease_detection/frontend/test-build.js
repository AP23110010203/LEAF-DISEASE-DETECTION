const { execSync } = require('child_process');
const fs = require('fs');
try {
  execSync('npm run build', {stdio: 'pipe'});
} catch (e) {
  fs.writeFileSync('build-error.txt', e.stderr.toString() + '\\n' + e.stdout.toString(), 'utf8');
}
