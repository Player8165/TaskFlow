import { Link } from 'react-router-dom';
import LegalLayout, { LegalSection } from '../components/layout/LegalLayout';

const EFFECTIVE_DATE = 'December 21, 2026';

export default function DataDeletionPage() {
  return (
    <LegalLayout
      title="User Data Deletion Instructions"
      subtitle="Step-by-step instructions to remove TaskFlow's access to your Facebook or Google account and permanently delete your personal data."
      lastUpdated={EFFECTIVE_DATE}
    >
      <LegalSection id="overview" title="How to Delete Your Data">
        <p className="m-0! text-slate-700!">
          TaskFlow respects your right to control and delete your personal information. If you
          created an account directly or signed in with Facebook Login (Meta) or Google Sign-In,
          follow the steps below to revoke access and request complete data deletion.
        </p>
      </LegalSection>

      <LegalSection id="facebook" number="1" title="Remove TaskFlow from Your Facebook Account">
        <ol className="list-decimal space-y-2 pl-5">
          <li>Sign in to your Facebook account and open your <strong>Settings &amp; Privacy</strong> menu.</li>
          <li>Click <strong>Settings</strong>.</li>
          <li>In the left sidebar, select <strong>Security and Login</strong> or <strong>Apps and Websites</strong>.</li>
          <li>Find <strong>TaskFlow</strong> in the list of active apps and click <strong>Remove</strong>.</li>
          <li>Confirm removal. This immediately stops TaskFlow from receiving any further data from Facebook.</li>
        </ol>
      </LegalSection>

      <LegalSection id="google" number="2" title="Remove TaskFlow from Your Google Account">
        <ol className="list-decimal space-y-2 pl-5">
          <li>Go to your Google Account settings and select <strong>Security</strong>.</li>
          <li>Under <strong>Your connections to third-party apps &amp; services</strong>, click <strong>See all connections</strong>.</li>
          <li>Select <strong>TaskFlow</strong> and choose <strong>Delete all connections you have with TaskFlow</strong>.</li>
        </ol>
      </LegalSection>

      <LegalSection id="account-deletion" number="3" title="Request Permanent Deletion from TaskFlow">
        <p className="m-0! text-slate-700!">
          To permanently erase your TaskFlow account and stored personal data from our database,
          send a deletion request from the email address associated with your account:
        </p>
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 text-sm text-slate-800">
          <p className="m-0! text-slate-800!">
            <strong className="text-slate-900">Email:</strong>{' '}
            <a
              href="mailto:privacy@taskflow.example?subject=Data%20Deletion%20Request"
              className="font-medium text-indigo-700 hover:underline"
            >
              privacy@taskflow.example
            </a>
          </p>
          <p className="m-0! mt-1! text-slate-800!">
            <strong className="text-slate-900">Subject:</strong> <code>Data Deletion Request</code>
          </p>
          <p className="m-0! mt-1! text-slate-800!">
            <strong className="text-slate-900">Include:</strong> Your full name, registered email
            address, and sign-in method (Email, Facebook, or Google).
          </p>
        </div>
      </LegalSection>

      <LegalSection id="what-is-deleted" number="4" title="What Data Is Deleted &amp; Timeline">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong className="text-slate-900">Deleted Data:</strong> Your user profile (name,
            email address, password hash if local, avatar URL, and Google/Facebook provider ID) is
            permanently deleted or anonymized, and your active session cookie is invalidated.
          </li>
          <li>
            <strong className="text-slate-900">Workspace Records:</strong> References to your
            account in shared projects, tasks, comments, or immutable audit logs may be anonymized
            where needed to preserve team project history.
          </li>
          <li>
            <strong className="text-slate-900">Processing Time:</strong> We verify and complete
            deletion requests within <strong>30 days</strong> and send written confirmation once
            completed.
          </li>
        </ul>
        <p className="m-0! text-slate-700!">
          For full details on how we handle personal data, see our{' '}
          <Link to="/privacy-policy" className="font-medium text-indigo-600 hover:underline">
            Privacy Policy
          </Link>{' '}
          and{' '}
          <Link to="/terms-of-service" className="font-medium text-indigo-600 hover:underline">
            Terms of Service
          </Link>
          .
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
