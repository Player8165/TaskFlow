import { Link } from 'react-router-dom';
import LegalLayout, { LegalSection } from '../components/layout/LegalLayout';

const EFFECTIVE_DATE = 'December 21, 2026';

const toc = [
  { id: 'overview', label: '1. Overview and Scope' },
  { id: 'information-collected', label: '2. Information We Collect' },
  { id: 'oauth-data', label: '3. Google and Facebook (Meta) Login Data' },
  { id: 'how-we-use', label: '4. How We Use Your Information' },
  { id: 'legal-bases', label: '5. Legal Bases for Processing' },
  { id: 'cookies', label: '6. Cookies and Session Technologies' },
  { id: 'sharing', label: '7. Data Sharing and Third-Party Processors' },
  { id: 'retention', label: '8. Data Retention' },
  { id: 'security', label: '9. Security Measures' },
  { id: 'data-deletion', label: '10. User Data Deletion Instructions' },
  { id: 'your-rights', label: '11. Your Privacy Rights' },
  { id: 'children', label: '12. Children’s Privacy' },
  { id: 'international', label: '13. International Data Transfers' },
  { id: 'changes', label: '14. Changes to This Privacy Policy' },
  { id: 'contact', label: '15. Contact Us' },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      subtitle="How TaskFlow collects, uses, stores, protects, and deletes your personal information, including data received through Google Sign-In and Facebook Login."
      lastUpdated={EFFECTIVE_DATE}
    >
      {/* Table of Contents */}
      <nav
        aria-label="Table of Contents"
        className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
      >
        <p className="m-0! mb-2! text-xs! font-semibold uppercase tracking-wide text-slate-600!">
          Table of Contents
        </p>
        <ul className="m-0 grid list-none grid-cols-1 gap-1.5 p-0 sm:grid-cols-2">
          {toc.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="text-xs font-medium text-indigo-600 no-underline hover:text-indigo-800 hover:underline sm:text-sm"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <LegalSection id="overview" number="1" title="Overview and Scope">
        <p className="m-0! text-slate-700!">
          TaskFlow (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) provides a web-based
          project and team task management application (the &ldquo;Service&rdquo;). This Privacy
          Policy explains what personal data we collect when you create an account, sign in using
          email/password, Google Sign-In, or Facebook Login (Meta), and collaborate on projects and
          tasks through TaskFlow.
        </p>
        <p className="m-0! text-slate-700!">
          By accessing or using the Service, you acknowledge that you have read and understood this
          Privacy Policy. If you do not agree with our practices, please do not use the Service.
        </p>
      </LegalSection>

      <LegalSection id="information-collected" number="2" title="Information We Collect">
        <p className="m-0! text-slate-700!">
          We collect only the information necessary to provide, secure, and improve the Service:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="text-slate-900">Account &amp; Profile Information:</strong> Your full
            name, email address, role within the workspace (<code>Admin</code>,{' '}
            <code>Manager</code>, or <code>Member</code>), profile avatar URL (optional),
            authentication provider (<code>local</code>, <code>google</code>, or{' '}
            <code>facebook</code>), and account creation/update timestamps.
          </li>
          <li>
            <strong className="text-slate-900">Authentication Credentials:</strong> If you register
            with email and password, we store a salted cryptographic hash of your password using{' '}
            <code>bcrypt</code>. We never store plaintext passwords, and password hashes are
            excluded from standard API responses.
          </li>
          <li>
            <strong className="text-slate-900">Workspace &amp; Collaboration Data:</strong> Projects
            you create or join (name, description, status, owner, members, start and due dates),
            tasks (title, description, assignee, creator, priority, status, labels, and due dates),
            comments posted on tasks, and activity logs recording task actions (such as task
            creation, assignment, status/priority updates, and comments) with timestamps and actor
            identifiers.
          </li>
          <li>
            <strong className="text-slate-900">Technical &amp; Log Information:</strong> Standard
            HTTP request logs generated for security, troubleshooting, and reliability (such as
            request method, route path, status code, response time, and timestamp).
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="oauth-data" number="3" title="Google and Facebook (Meta) Login Data">
        <p className="m-0! text-slate-700!">
          You may optionally sign in to TaskFlow using third-party authentication providers:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="text-slate-900">Facebook Login (Meta Platforms, Inc.):</strong> When
            you choose &ldquo;Continue with Facebook,&rdquo; we request the{' '}
            <code>public_profile</code> and <code>email</code> permissions. From Meta&rsquo;s Graph
            API we receive and store your Facebook user ID (<code>providerId</code>), full name,
            email address, and profile picture URL. We verify your access token directly with
            Meta&rsquo;s token inspection endpoint (<code>debug_token</code>) before signing you in.
            We do <strong>not</strong> access your friends list, posts, private messages, or post on
            your behalf. We comply with Meta Platform Terms and Developer Policies, and we do not
            sell, license, or transfer Facebook user data to data brokers or ad networks.
          </li>
          <li>
            <strong className="text-slate-900">Google Sign-In (Google LLC):</strong> When you choose
            &ldquo;Continue with Google,&rdquo; we verify your Google ID token server-side and
            receive your Google account identifier (<code>sub</code>), display name, email address,
            and profile picture URL. We use this data solely to authenticate you and populate your
            TaskFlow profile, and we do not request access to Gmail, Drive, Calendar, or other Google
            services.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="how-we-use" number="4" title="How We Use Your Information">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>To create, authenticate, and manage your TaskFlow account.</li>
          <li>To enable project creation, task assignment, commenting, and team collaboration.</li>
          <li>To enforce role-based access controls (Admin, Manager, Member).</li>
          <li>To generate project/task dashboard metrics and immutable task activity histories.</li>
          <li>To maintain security, detect unauthorized access, and prevent abuse or fraud.</li>
          <li>To respond to support inquiries, privacy requests, and legal obligations.</li>
        </ul>
        <p className="m-0! text-slate-700!">
          We do <strong>not</strong> sell your personal data, use it for targeted third-party
          advertising, or engage in automated profiling.
        </p>
      </LegalSection>

      <LegalSection id="legal-bases" number="5" title="Legal Bases for Processing">
        <p className="m-0! text-slate-700!">
          Where applicable under data protection laws such as the GDPR, we process your personal
          data based on:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong className="text-slate-900">Contractual Necessity:</strong> To provide the core
            TaskFlow workspace and account features you request.
          </li>
          <li>
            <strong className="text-slate-900">Consent:</strong> When you voluntarily connect your
            Google or Facebook account to sign in.
          </li>
          <li>
            <strong className="text-slate-900">Legitimate Interests:</strong> To secure the
            platform, maintain audit integrity, and troubleshoot technical issues.
          </li>
          <li>
            <strong className="text-slate-900">Legal Compliance:</strong> To comply with applicable
            laws, regulations, and lawful governmental requests.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="cookies" number="6" title="Cookies and Session Technologies">
        <p className="m-0! text-slate-700!">
          TaskFlow uses a strictly necessary authentication cookie named <code>token</code>{' '}
          containing a signed JSON Web Token (JWT) to keep you signed in across requests.
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong className="text-slate-900">HttpOnly:</strong> The cookie cannot be read by
            client-side JavaScript, protecting against cross-site scripting (XSS) token theft.
          </li>
          <li>
            <strong className="text-slate-900">Security Attributes:</strong> Configured with{' '}
            <code>Secure</code> and <code>SameSite=None</code> in production (HTTPS) and{' '}
            <code>SameSite=Lax</code> in local development.
          </li>
          <li>
            <strong className="text-slate-900">Duration:</strong> Expires after 7 days or
            immediately upon clicking <strong>Logout</strong>.
          </li>
        </ul>
        <p className="m-0! text-slate-700!">
          Third-party authentication widgets (Google Sign-In and Facebook SDK) may set their own
          functional cookies governed by Google&rsquo;s and Meta&rsquo;s respective privacy
          policies. We do not use advertising or analytics tracking cookies.
        </p>
      </LegalSection>

      <LegalSection id="sharing" number="7" title="Data Sharing and Third-Party Processors">
        <p className="m-0! text-slate-700!">
          We share personal information only in the following limited circumstances:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong className="text-slate-900">Within Your Workspace:</strong> Your name, email
            address, role, avatar, assigned tasks, comments, and activity entries are visible to
            authorized members, managers, and administrators in your shared projects.
          </li>
          <li>
            <strong className="text-slate-900">Infrastructure &amp; Database Hosting:</strong> We
            use cloud infrastructure and MongoDB database services to host and store application
            data under confidentiality and security commitments.
          </li>
          <li>
            <strong className="text-slate-900">OAuth Identity Verification:</strong> Google LLC and
            Meta Platforms, Inc. strictly for verifying your sign-in token when you choose those
            login methods.
          </li>
          <li>
            <strong className="text-slate-900">Legal Requirements:</strong> When required by law,
            subpoena, court order, or to protect the rights, safety, and security of users or the
            Service.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="retention" number="8" title="Data Retention">
        <p className="m-0! text-slate-700!">
          We retain your account profile and workspace data for as long as your account remains
          active or as needed to provide the Service. Activity logs are stored as immutable audit
          records for workspace accountability while associated projects and tasks exist.
        </p>
        <p className="m-0! text-slate-700!">
          When you request account or data deletion, we remove or anonymize your personal data
          within 30 days, except where retention is required by law or in encrypted backups that
          expire automatically on their standard rotation schedule.
        </p>
      </LegalSection>

      <LegalSection id="security" number="9" title="Security Measures">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Passwords hashed with <code>bcrypt</code> (cost factor 12).</li>
          <li>Authenticated sessions protected with signed JWTs in <code>HttpOnly</code> cookies.</li>
          <li>HTTP security headers enforced via <code>helmet</code> and strict CORS origin controls.</li>
          <li>Role-based authorization checks enforced server-side on protected endpoints.</li>
          <li>Request payload validation using schema enforcement (<code>zod</code>).</li>
        </ul>
        <p className="m-0! text-slate-700!">
          No online service can guarantee absolute security, so we encourage using strong, unique
          passwords and logging out on shared devices.
        </p>
      </LegalSection>

      <LegalSection id="data-deletion" number="10" title="User Data Deletion Instructions">
        <p className="m-0! text-slate-700!">
          In compliance with Meta Platform Terms and applicable privacy laws, you can request
          deletion of your TaskFlow account and associated personal data (including data obtained
          via Facebook Login or Google Sign-In) at any time:
        </p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <strong className="text-slate-900">Revoke Facebook Access (Optional):</strong> Log in to
            Facebook &rarr; <strong>Settings &amp; Privacy</strong> &rarr; <strong>Settings</strong>{' '}
            &rarr; <strong>Apps and Websites</strong> &rarr; select <strong>TaskFlow</strong> &rarr;
            click <strong>Remove</strong>.
          </li>
          <li>
            <strong className="text-slate-900">Revoke Google Access (Optional):</strong> Visit your
            Google Account &rarr; <strong>Security</strong> &rarr;{' '}
            <strong>Third-party apps &amp; services</strong> &rarr; select <strong>TaskFlow</strong>{' '}
            &rarr; click <strong>Delete all connections</strong>.
          </li>
          <li>
            <strong className="text-slate-900">Request Account &amp; Data Deletion:</strong> Send an
            email from your registered email address to{' '}
            <a
              href="mailto:privacy@taskflow.example?subject=Data%20Deletion%20Request"
              className="font-medium text-indigo-600 hover:underline"
            >
              privacy@taskflow.example
            </a>{' '}
            with the subject line <code>&ldquo;Data Deletion Request&rdquo;</code> and include your
            account name and email address (or contact your workspace Admin).
          </li>
          <li>
            <strong className="text-slate-900">Processing &amp; Confirmation:</strong> We will
            verify your identity, permanently delete your personal account details (name, email,
            password hash, avatar, and OAuth provider ID), remove your association from tasks, and
            send you written confirmation within 30 days.
          </li>
        </ol>
        <p className="m-0! text-slate-700!">
          For a standalone summary of these steps, visit our{' '}
          <Link to="/data-deletion" className="font-medium text-indigo-600 hover:underline">
            Data Deletion Instructions page
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection id="your-rights" number="11" title="Your Privacy Rights">
        <p className="m-0! text-slate-700!">
          Depending on your location (including under the GDPR, UK GDPR, and CCPA/CPRA), you may
          have the right to:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Access a copy of the personal data we hold about you.</li>
          <li>Update or correct inaccurate profile information (available directly in your Profile page).</li>
          <li>Request deletion of your personal data (&ldquo;right to be forgotten&rdquo;).</li>
          <li>Object to or restrict certain processing of your data.</li>
          <li>Receive your data in a structured, commonly used, machine-readable format.</li>
          <li>Withdraw consent at any time where processing is based on consent.</li>
          <li>Lodge a complaint with your local data protection authority.</li>
        </ul>
      </LegalSection>

      <LegalSection id="children" number="12" title="Children’s Privacy">
        <p className="m-0! text-slate-700!">
          TaskFlow is not intended for children under the age of 13 (or 16 where required by local
          law). We do not knowingly collect personal information from children. If you believe a
          child has provided personal data through the Service, please contact us so we can delete
          it promptly.
        </p>
      </LegalSection>

      <LegalSection id="international" number="13" title="International Data Transfers">
        <p className="m-0! text-slate-700!">
          Your data may be processed and stored in countries other than your country of residence,
          where our hosting and database providers operate. Where required, we rely on appropriate
          safeguards such as standard contractual clauses and reputable cloud providers with strong
          security standards.
        </p>
      </LegalSection>

      <LegalSection id="changes" number="14" title="Changes to This Privacy Policy">
        <p className="m-0! text-slate-700!">
          We may update this Privacy Policy periodically to reflect changes to the Service, legal
          requirements, or third-party integrations. Any updates will be posted on this page with an
          updated &ldquo;Last Updated&rdquo; date. Continued use of the Service after changes take
          effect constitutes acceptance of the revised policy.
        </p>
      </LegalSection>

      <LegalSection id="contact" number="15" title="Contact Us">
        <p className="m-0! text-slate-700!">
          If you have questions about this Privacy Policy, your personal data, or wish to exercise
          any privacy rights, please contact us at:
        </p>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          <p className="m-0! font-semibold text-slate-900!">TaskFlow Privacy Team</p>
          <p className="m-0! mt-1! text-slate-700!">
            Email:{' '}
            <a
              href="mailto:privacy@taskflow.example"
              className="font-medium text-indigo-600 hover:underline"
            >
              privacy@taskflow.example
            </a>
          </p>
        </div>
      </LegalSection>
    </LegalLayout>
  );
}
