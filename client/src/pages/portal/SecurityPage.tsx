import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Laptop, LogOut } from 'lucide-react';
import { authService } from '@/services/auth.service';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge, Skeleton } from '@/components/ui/Primitives';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Input, Label } from '@/components/ui/FormControls';
import { extractErrorMessage, formatDateTime } from '@/lib/utils';

export function SecurityPage() {
  const queryClient = useQueryClient();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const sessionsQuery = useQuery({
    queryKey: ['customer-sessions'],
    queryFn: authService.getSessions,
  });

  const historyQuery = useQuery({
    queryKey: ['customer-login-history'],
    queryFn: () => authService.getLoginHistory(20),
  });

  const changePwdMutation = useMutation({
    mutationFn: () =>
      authService.changePassword({ currentPassword, newPassword, confirmPassword }),
    onSuccess: (res) => {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setFeedback({ type: 'success', text: res.message || 'Password updated.' });
      queryClient.invalidateQueries({ queryKey: ['customer-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['customer-login-history'] });
    },
    onError: (err) => setFeedback({ type: 'error', text: extractErrorMessage(err) }),
  });

  const logoutOthersMutation = useMutation({
    mutationFn: authService.logoutOtherDevices,
    onSuccess: (res) => {
      setFeedback({ type: 'success', text: res.message || 'Other sessions signed out.' });
      queryClient.invalidateQueries({ queryKey: ['customer-sessions'] });
    },
    onError: (err) => setFeedback({ type: 'error', text: extractErrorMessage(err) }),
  });

  const revokeMutation = useMutation({
    mutationFn: (sessionId: string) => authService.revokeSession(sessionId),
    onSuccess: () => {
      setFeedback({ type: 'success', text: 'Device session revoked.' });
      queryClient.invalidateQueries({ queryKey: ['customer-sessions'] });
    },
    onError: (err) => setFeedback({ type: 'error', text: extractErrorMessage(err) }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-nsc-text">Security &amp; Sessions</h1>
        <p className="text-sm text-nsc-muted">
          Manage your password, active signed-in devices, and login history.
        </p>
      </div>

      {feedback && (
        <Alert variant={feedback.type === 'success' ? 'success' : 'error'}>
          {feedback.text}
        </Alert>
      )}

      {/* Change Password */}
      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>
            Updating your password signs out all other active devices automatically.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 max-w-lg">
          <div>
            <Label htmlFor="cp">Current Password</Label>
            <Input
              id="cp"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="np">New Password</Label>
            <Input
              id="np"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="cnp">Confirm New Password</Label>
            <Input
              id="cnp"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <Button
            isLoading={changePwdMutation.isPending}
            onClick={() => changePwdMutation.mutate()}
          >
            Update Password
          </Button>
        </CardContent>
      </Card>

      {/* Active Sessions */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <CardTitle>Active Devices</CardTitle>
            <CardDescription>Sessions currently authenticated with your account.</CardDescription>
          </div>
          <Button
            variant="dangerOutline"
            size="sm"
            isLoading={logoutOthersMutation.isPending}
            onClick={() => logoutOthersMutation.mutate()}
          >
            <LogOut className="h-3.5 w-3.5" />
            Log out other devices
          </Button>
        </CardHeader>
        <CardContent>
          {sessionsQuery.isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <ul className="divide-y divide-nsc-border">
              {(sessionsQuery.data || []).map((session) => (
                <li
                  key={session.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-lg bg-primary-light text-primary flex items-center justify-center shrink-0">
                      <Laptop className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-nsc-text flex items-center gap-2">
                        {session.deviceLabel}
                        {session.isCurrent && <Badge variant="success">This device</Badge>}
                      </p>
                      <p className="text-xs text-nsc-muted">
                        IP: {session.ipAddress || '—'} · Last active:{' '}
                        {formatDateTime(session.lastUsedAt)}
                      </p>
                    </div>
                  </div>
                  {!session.isCurrent && (
                    <Button
                      variant="outline"
                      size="sm"
                      isLoading={revokeMutation.isPending}
                      onClick={() => revokeMutation.mutate(session.id)}
                    >
                      Revoke
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Login History */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Recent Login Activity</CardTitle>
          <CardDescription>Audit log of sign-in, logout, and password events.</CardDescription>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {historyQuery.isLoading ? (
            <div className="p-5">
              <Skeleton className="h-36 w-full" />
            </div>
          ) : (
            <table className="w-full text-left text-xs min-w-[540px]">
              <thead className="border-y border-nsc-line bg-[#F8FAFE] text-[10px] font-bold uppercase tracking-wider text-nsc-muted">
                <tr>
                  <th className="py-2.5 px-6">Event</th>
                  <th className="py-2.5 px-4">Device</th>
                  <th className="py-2.5 px-4">IP Address</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-6">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nsc-line/80">
                {(historyQuery.data || []).map((row) => (
                  <tr key={row._id} className="hover:bg-primary-light/40 transition-colors">
                    <td className="py-3 px-6 font-semibold text-nsc-heading">
                      {row.event.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3 px-4 text-nsc-muted">{row.deviceLabel || '—'}</td>
                    <td className="py-3 px-4 text-nsc-muted tabular-nums">
                      {row.ipAddress || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={row.success ? 'success' : 'error'}>
                        {row.success ? 'Success' : 'Failed'}
                      </Badge>
                    </td>
                    <td className="py-3 px-6 text-nsc-muted tabular-nums">
                      {formatDateTime(row.createdAt)}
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
