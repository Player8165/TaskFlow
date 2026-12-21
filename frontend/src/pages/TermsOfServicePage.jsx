import { Link } from 'react-router-dom';
import LegalLayout, { LegalSection } from '../components/layout/LegalLayout';

const EFFECTIVE_DATE = 'December 21, 2026';

const toc = [
  { id: 'acceptance', label: '1. Acceptance of Terms' },
  { id: 'description', label: '2. Description of the Service' },
  { id: 'eligibility', label: '3. Eligibility and Accounts' },
  { id: 'security', label: '4. Account Security' },
  { id: 'roles', label: '5. Roles and Team Workspaces' },
  { id: 'user-content', label: '6. User Content and Ownership' },
  { id: 'acceptable-use', label: '7. Acceptable Use Policy' },
  { id: 'third-party', label: '8. Third-Party Services and OAuth' },
  { id: 'privacy', label: '9. Privacy and Data Protection' },
  { id: 'termination', label: '10. Termination and Deletion' },
  { id: 'availability', label: '11. Service Availability and Changes' },
  { id: 'disclaimers', label: '12. Disclaimer of Warranties' },
  { id: 'liability', label: '13. Limitation of Liability' },
  { id: 'indemnification', label: '14. Indemnification' },
  { id: 'governing-law', label: '15. Governing Law and Disputes' },
  { id: 'changes', label: '16. Changes to These Terms' },
  { id: 'contact', label: '17. Contact Information' },
];

export default function TermsOfServicePage() {
  return (
    <LegalLayout
      title="Terms of Service"
      subtitle="The terms and conditions governing your access to and use of the TaskFlow project and team task management platform."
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

      <LegalSection id="acceptance" number="1" title="Acceptance of Terms">
        <p className="m-0! text-slate-700!">
          By creating an account, signing in (including via Google Sign-In or Facebook Login), or
          otherwise accessing or using TaskFlow (the &ldquo;Service&rdquo;), you agree to be bound
          by these Terms of Service (&ldquo;Terms&rdquo;) and our{' '}
          <Link to="/privacy-policy" className="font-medium text-indigo-600 hover:underline">
            Privacy Policy
          </Link>
          . If you are using the Service on behalf of an organization or team, you represent that
          you have the authority to bind that organization to these Terms.
        </p>
      </LegalSection>

      <LegalSection id="description" number="2" title="Description of the Service">
        <p className="m-0! text-slate-700!">
          TaskFlow is a collaborative project and task management web application that allows users
          and teams to organize projects, create and assign tasks, track status and priority, post
          comments, view dashboard analytics, and maintain immutable task activity logs.
        </p>
      </LegalSection>

      <LegalSection id="eligibility" number="3" title="Eligibility and Accounts">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>You must be at least 13 years old (or 16 where required by local law) to use the Service.</li>
          <li>You agree to provide accurate, complete, and current registration information.</li>
          <li>
            You may register using an email address and password or authenticate via supported
            third-party providers (Google or Facebook).
          </li>
          <li>
            One person may not maintain multiple accounts to evade role restrictions, bans, or
            platform policies.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="security" number="4" title="Account Security">
        <p className="m-0! text-slate-700!">
          You are responsible for safeguarding your login credentials (including any linked Google
          or Facebook account) and for all activities occurring under your account. You must notify
          us promptly if you suspect unauthorized access to or misuse of your account.
        </p>
      </LegalSection>

      <LegalSection id="roles" number="5" title="Roles and Team Workspaces">
        <p className="m-0! text-slate-700!">
          TaskFlow implements role-based access control to manage team collaboration:
        </p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong className="text-slate-900">Admin:</strong> Full access to manage team members,
            assign roles, create/modify/delete projects, and oversee tasks. Note: the first account
            registered on a new deployment is assigned the <code>Admin</code> role by default.
          </li>
          <li>
            <strong className="text-slate-900">Manager:</strong> Can create and manage projects,
            assign tasks to team members, and view team management tools.
          </li>
          <li>
            <strong className="text-slate-900">Member:</strong> Can participate in assigned
            projects, view and update assigned tasks, and collaborate through comments.
          </li>
        </ul>
        <p className="m-0! text-slate-700!">
          Workspace administrators are responsible for appropriately granting and revoking access
          for their team members.
        </p>
      </LegalSection>

      <LegalSection id="user-content" number="6" title="User Content and Ownership">
        <p className="m-0! text-slate-700!">
          You retain all ownership rights to the projects, task descriptions, comments, and other
          content you submit to TaskFlow (&ldquo;User Content&rdquo;). By submitting User Content,
          you grant TaskFlow a limited, non-exclusive, royalty-free license to host, store, display,
          and transmit that content solely as necessary to operate and provide the Service to you
          and your authorized workspace members.
        </p>
        <p className="m-0! text-slate-700!">
          You represent that you have all rights necessary to submit your User Content and that it
          does not infringe any third-party intellectual property, privacy, or contractual rights.
        </p>
      </LegalSection>

      <LegalSection id="acceptable-use" number="7" title="Acceptable Use Policy">
        <p className="m-0! text-slate-700!">You agree not to:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Use the Service for any unlawful, fraudulent, harmful, or abusive purpose.</li>
          <li>Upload malware, malicious scripts, or content designed to disrupt the Service.</li>
          <li>
            Attempt to bypass authentication, role-based access controls, rate limits, or security
            mechanisms, or probe/scan our infrastructure without permission.
          </li>
          <li>
            Attempt to tamper with immutable activity logs or impersonate another user or
            organization.
          </li>
          <li>
            Use automated scraping or abusive high-volume requests that degrade performance for
            other users.
          </li>
          <li>Upload illegal, defamatory, harassing, or infringing content.</li>
        </ul>
      </LegalSection>

      <LegalSection id="third-party" number="8" title="Third-Party Services and OAuth">
        <p className="m-0! text-slate-700!">
          TaskFlow integrates with third-party authentication providers, including{' '}
          <strong className="text-slate-900">Google Sign-In</strong> and{' '}
          <strong className="text-slate-900">Facebook Login (Meta)</strong>. Your use of those
          services is also governed by their respective terms and privacy policies. We are not
          responsible for the availability, policies, or practices of third-party platforms, and
          outages or permission changes on those platforms may affect your ability to sign in via
          OAuth.
        </p>
      </LegalSection>

      <LegalSection id="privacy" number="9" title="Privacy and Data Protection">
        <p className="m-0! text-slate-700!">
          Our collection, use, retention, and deletion of personal information are described in our{' '}
          <Link to="/privacy-policy" className="font-medium text-indigo-600 hover:underline">
            Privacy Policy
          </Link>
          . By using TaskFlow, you agree that we may process your data in accordance with that
          policy.
        </p>
      </LegalSection>

      <LegalSection id="termination" number="10" title="Termination and Deletion">
        <p className="m-0! text-slate-700!">
          You may stop using TaskFlow and request deletion of your account and personal data at any
          time by following our{' '}
          <Link to="/data-deletion" className="font-medium text-indigo-600 hover:underline">
            User Data Deletion Instructions
          </Link>
          .
        </p>
        <p className="m-0! text-slate-700!">
          We reserve the right to suspend or terminate accounts that materially violate these Terms,
          pose a security risk, or are required to be disabled by law, with notice where reasonably
          practicable.
        </p>
      </LegalSection>

      <LegalSection id="availability" number="11" title="Service Availability and Changes">
        <p className="m-0! text-slate-700!">
          We strive to keep TaskFlow reliable and secure, but we do not guarantee uninterrupted or
          error-free operation. We may update, add, modify, or discontinue features of the Service
          from time to time, including scheduled or emergency maintenance.
        </p>
      </LegalSection>

      <LegalSection id="disclaimers" number="12" title="Disclaimer of Warranties">
        <p className="m-0! text-slate-700!">
          THE SERVICE IS PROVIDED &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; WITHOUT
          WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED
          WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, AND
          NON-INFRINGEMENT.
        </p>
      </LegalSection>

      <LegalSection id="liability" number="13" title="Limitation of Liability">
        <p className="m-0! text-slate-700!">
          TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, TASKFLOW AND ITS OPERATORS,
          CONTRIBUTORS, AND AFFILIATES SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL,
          CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF DATA, PROFITS, REVENUE, OR GOODWILL,
          ARISING OUT OF OR RELATED TO YOUR USE OF OR INABILITY TO USE THE SERVICE.
        </p>
      </LegalSection>

      <LegalSection id="indemnification" number="14" title="Indemnification">
        <p className="m-0! text-slate-700!">
          You agree to indemnify and hold harmless TaskFlow and its operators from any claims,
          liabilities, damages, losses, and reasonable legal fees arising from your misuse of the
          Service, your User Content, or your violation of these Terms or applicable laws.
        </p>
      </LegalSection>

      <LegalSection id="governing-law" number="15" title="Governing Law and Disputes">
        <p className="m-0! text-slate-700!">
          These Terms are governed by and construed in accordance with the applicable laws of the
          jurisdiction in which the Service operator is established, without regard to conflict-of-law
          principles. Before initiating formal legal proceedings, both parties agree to attempt in
          good faith to resolve any dispute informally by contacting us.
        </p>
      </LegalSection>

      <LegalSection id="changes" number="16" title="Changes to These Terms">
        <p className="m-0! text-slate-700!">
          We may revise these Terms from time to time. When we make changes, we will update the
          &ldquo;Last Updated&rdquo; date at the top of this page. Continued use of the Service
          after updated Terms become effective constitutes your acceptance of the revised Terms.
        </p>
      </LegalSection>

      <LegalSection id="contact" number="17" title="Contact Information">
        <p className="m-0! text-slate-700!">
          If you have any questions about these Terms of Service, please contact us at:
        </p>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          <p className="m-0! font-semibold text-slate-900!">TaskFlow Support Team</p>
          <p className="m-0! mt-1! text-slate-700!">
            Email:{' '}
            <a
              href="mailto:support@taskflow.example"
              className="font-medium text-indigo-600 hover:underline"
            >
              support@taskflow.example
            </a>
          </p>
        </div>
      </LegalSection>
    </LegalLayout>
  );
}
