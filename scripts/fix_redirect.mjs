import fs from 'fs';

let c = fs.readFileSync('frontend/src/services/supabaseApi.js', 'utf8');
const oldLogout = [
  '    logout(redirectUrl) {',
  '      supabase.auth.signOut().then(() => {',
  '        if (redirectUrl) window.location.href = redirectUrl;',
  '      });',
  '    },'
].join('\n');
const newLogout = [
  '    logout(redirectUrl) {',
  '      supabase.auth.signOut().then(() => {',
  '        if (redirectUrl) {',
  '          try {',
  '            const url = new URL(redirectUrl, window.location.origin);',
  '            if (url.origin === window.location.origin) {',
  '              window.location.href = redirectUrl;',
  '            } else {',
  "              window.location.href = '/login';",
  '            }',
  '          } catch {',
  "            window.location.href = '/login';",
  '          }',
  '        }',
  '      });',
  '    },'
].join('\n');
c = c.replace(oldLogout, newLogout);
fs.writeFileSync('frontend/src/services/supabaseApi.js', c, 'utf8');
console.log('supabaseApi.js fixed');