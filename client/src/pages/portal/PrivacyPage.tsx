import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { consentService } from '@/services/consent.service';
import type { ConsentPurpose } from '@/types/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge, Skeleton } from '@/components/ui/Primitives';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { extractErrorMessage, formatDateTime } from '@/lib/utils';

const PURPOSE_LABELS: Record<ConsentPurpose, { title: string; desc: string }> = {
  TERMS_AND_CONDITIONS: {
    title: 'Terms & Conditions',
    desc: 'Required governing terms for using the NSC Customer Platform.',
  },
  PRIVACY_POLICY: {
    title: 'Privacy Policy',
    desc: 'Required acknowledgement of how NSC collects and protects your personal data.',
  },
  DATA_PROCESSING: {
    title: 'Account Data Processing',
    desc: 'Required consent to maintain your customer profile and loan records.',
  },
  LENDER_DATA_SHARING: {
    title: 'Partner Lender Data Sharing',
    desc: 'Optional authorization required before sharing applications with specific lenders.',
  },
  CREDIT_BUREAU_CHECK: {
    title: 'Credit Bureau Check',
    desc: 'Optional consent for authorized credit-bureau eligibility checks.',
  },
  MARKETING_COMMUNICATION: {
    title: 'Promotional & Marketing Updates',
    desc: 'Optional SMS, email, or WhatsApp communications about new loan offerings.',
  },
};

export function PrivacyPage() {
  const queryClient = useQueryClient();
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const consentsQuery = useQuery({
    queryKey: ['customer-consents'],
    queryFn: consentService.list,
  });

  const grantMutation = useMutation({
    mutationFn: (purpose: ConsentPurpose) => consentService.grant(purpose),
    onSuccess: () => {
      setFeedback({ type: 'success', text: 'Consent preference updated.' });
      queryClient.invalidateQueries({ queryKey: ['customer-consents'] });
    },
    onError: (err) => setFeedback({ type: 'error', text: extractErrorMessage(err) }),
  });

  const withdrawMutation = useMutation({
    mutationFn: (purpose: ConsentPurpose) =>
      consentService.withdraw(purpose, 'Withdrawn by customer via Privacy Settings'),
    onSuccess: () => {
      setFeedback({ type: 'success', text: 'Optional consent withdrawn successfully.' });
      queryClient.invalidateQueries({ queryKey: ['customer-consents'] });
    },
    onError: (err) => setFeedback({ type: 'error', text: extractErrorMessage(err) }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-nsc-text">Privacy &amp; Consent Management</h1>
        <p className="text-sm text-nsc-muted">
          Review and control every consent recorded on your NSC account.
        </p>
      </div>

      {feedback && (
        <Alert variant={feedback.type === 'success' ? 'success' : 'error'}>
          {feedback.text}
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Active Consent Preferences</CardTitle>
          <CardDescription>
            Every change creates an immutable, timestamped audit entry.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {consentsQuery.isLoading ? (
            <Skeleton className="h-48 w-full" />
          ) : (
            <ul className="divide-y divide-nsc-border">
              {(consentsQuery.data?.summary || []).map((item) => {
                const info = PURPOSE_LABELS[item.purpose];
                const isGranted = item.currentStatus === 'GRANTED';
                return (
                  <li
                    key={item.purpose}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="max-w-xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-nsc-text">{info.title}</p>
                        <Badge variant={isGranted ? 'success' : 'neutral'}>
                          {item.currentStatus.replace(/_/g, ' ')}
                        </Badge>
                        <span className="text-[11px] text-nsc-muted">v{item.version}</span>
                      </div>
                      <p className="text-xs text-nsc-muted mt-1">{info.desc}</p>
                    </div>
                    {item.optional ? (
                      isGranted ? (
                        <Button
                          variant="dangerOutline"
                          size="sm"
                          isLoading={withdrawMutation.isPending}
                          onClick={() => withdrawMutation.mutate(item.purpose)}
                        >
                          Withdraw
                        </Button>
                      ) : (
                        <Button
                          variant="secondary"
                          size="sm"
                          isLoading={grantMutation.isPending}
                          onClick={() => grantMutation.mutate(item.purpose)}
                        >
                          Grant Consent
                        </Button>
                      )
                    ) : (
                      <Badge variant="blue">Required</Badge>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Consent Audit History</CardTitle>
          <CardDescription>Complete timestamped history of your consent actions.</CardDescription>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {consentsQuery.isLoading ? (
            <div className="p-5">
              <Skeleton className="h-32 w-full" />
            </div>
          ) : (
            <table className="w-full text-left text-xs min-w-[520px]">
              <thead className="border-y border-nsc-line bg-[#F8FAFE] text-[10px] font-bold uppercase tracking-wider text-nsc-muted">
                <tr>
                  <th className="py-2.5 px-6">Purpose</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Version</th>
                  <th className="py-2.5 px-6">Recorded At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nsc-line/80">
                {(consentsQuery.data?.history || []).map((entry) => (
                  <tr key={entry._id} className="hover:bg-primary-light/40 transition-colors">
                    <td className="py-3 px-6 font-semibold text-nsc-heading">
                      {PURPOSE_LABELS[entry.purpose]?.title || entry.purpose}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={entry.status === 'GRANTED' ? 'success' : 'warning'}>
                        {entry.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-nsc-muted">v{entry.version}</td>
                    <td className="py-3 px-6 text-nsc-muted tabular-nums">
                      {formatDateTime(entry.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
