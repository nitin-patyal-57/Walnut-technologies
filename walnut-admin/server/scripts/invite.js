// Invites a user to the admin panel: creates the account, emails the invite
// link and always prints the link (so it can be passed on manually).
//   npm run invite -- --email hr.mgr@walnutmedical.in --role hr --name "HR Manager"
// Options:
//   --app-url https://host   base URL used in the link (default: APP_URL)
//   --from "Name <addr>"     From header for the invite email (default: MAIL_FROM)
import { config } from '../src/config.js';
import { randomToken, sha256 } from '../src/lib/crypto.js';
import { connectDb, disconnectDb } from '../src/db.js';
import { inviteEmail, sendMail } from '../src/lib/mailer.js';
import { ROLES } from '../src/lib/permissions.js';
import { User } from '../src/models/User.js';
import { UserToken } from '../src/models/UserToken.js';

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : undefined;
}

const email = (arg('email') || '').trim().toLowerCase();
const role = (arg('role') || '').trim().toLowerCase();
const name = (arg('name') || '').trim();
const appUrl = (arg('app-url') || config.appUrl).replace(/\/$/, '');
const from = arg('from');

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !ROLES.includes(role)) {
  console.error(`Usage: npm run invite -- --email person@company.com --role ${ROLES.join('|')} [--name "Full Name"]`);
  process.exit(1);
}

const domains = config.allowedEmailDomains;
if (domains.length && !domains.includes(email.split('@')[1])) {
  console.error(`Only these domains can be invited: ${domains.map((d) => `@${d}`).join(', ')}`);
  process.exit(1);
}

await connectDb();

let user = await User.findOne({ email });
if (user && user.status === 'active') {
  console.error(`${email} already exists and is active — use "Forgot password" on the sign-in page instead.`);
  await disconnectDb();
  process.exit(1);
}
if (!user) {
  user = await User.create({ name: name || email.split('@')[0], email, role, status: 'invited' });
} else {
  if (name) user.name = name;
  user.role = role;
  await user.save();
}

const inviter = await User.findOne({ role: 'superadmin', status: 'active' }).sort({ createdAt: 1 });

await UserToken.deleteMany({ user: user._id, type: 'invite', usedAt: null });
const token = randomToken();
await UserToken.create({ user: user._id, type: 'invite', tokenHash: sha256(token), expiresAt: new Date(Date.now() + config.inviteTtlMs) });
const link = `${appUrl}${config.adminPath}/accept-invite?token=${token}`;

const delivered = await sendMail({
  ...(from ? { from } : {}),
  to: user.email,
  ...inviteEmail({ name: user.name, inviterName: inviter?.name || 'Walnut Admin', link }),
});

console.log(`\nInvited: ${user.name} <${user.email}>  (role: ${role})`);
console.log(delivered ? 'Invite email: SENT' : 'Invite email: NOT sent (provider rejected it or no API key) — share the link manually:');
console.log(`\n  ${link}\n`);
console.log('Valid 72 hours, single use.');
await disconnectDb();
