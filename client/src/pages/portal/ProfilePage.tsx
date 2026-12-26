import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { profileService } from '@/services/profile.service';
import { useAuthStore } from '@/stores/auth.store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Progress, SegmentedTabs, Skeleton } from '@/components/ui/Primitives';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Input, Label, Select } from '@/components/ui/FormControls';
import { extractErrorMessage } from '@/lib/utils';

type Tab = 'personal' | 'employment' | 'financial';

export function ProfilePage() {
  const queryClient = useQueryClient();
  const updateCustomer = useAuthStore((s) => s.updateCustomer);

  const [activeTab, setActiveTab] = useState<Tab>('personal');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const profileQuery = useQuery({
    queryKey: ['customer-profile'],
    queryFn: profileService.getProfile,
  });

  // Personal state
  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [fatherOrSpouseName, setFatherOrSpouseName] = useState('');
  const [gender, setGender] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('');
  const [currLine1, setCurrLine1] = useState('');
  const [currCity, setCurrCity] = useState('');
  const [currDistrict, setCurrDistrict] = useState('');
  const [currState, setCurrState] = useState('');
  const [currPincode, setCurrPincode] = useState('');
  const [residenceType, setResidenceType] = useState('');
  const [sameAsCurrent, setSameAsCurrent] = useState(true);

  // Employment state
  const [employmentType, setEmploymentType] = useState<'SALARIED' | 'SELF_EMPLOYED_PROFESSIONAL' | 'SELF_EMPLOYED_BUSINESS' | 'OTHER'>('SALARIED');
  const [companyOrBusinessName, setCompanyOrBusinessName] = useState('');
  const [designation, setDesignation] = useState('');
  const [workExperienceMonths, setWorkExperienceMonths] = useState('');
  const [businessVintageMonths, setBusinessVintageMonths] = useState('');
  const [empMonthlyIncome, setEmpMonthlyIncome] = useState('');
  const [empAnnualIncome, setEmpAnnualIncome] = useState('');
  const [businessTurnover, setBusinessTurnover] = useState('');

  // Financial state
  const [finMonthlyIncome, setFinMonthlyIncome] = useState('');
  const [existingEmi, setExistingEmi] = useState('');
  const [existingLoanCount, setExistingLoanCount] = useState('');
  const [totalExistingLoanAmount, setTotalExistingLoanAmount] = useState('');
  const [monthlyExpenses, setMonthlyExpenses] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountHolderName, setAccountHolderName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [accountType, setAccountType] = useState('');

  useEffect(() => {
    const data = profileQuery.data;
    if (!data) return;
    setFullName(data.customer.fullName || '');
    setDateOfBirth(data.customer.dateOfBirth ? data.customer.dateOfBirth.slice(0, 10) : '');
    setFatherOrSpouseName(data.personal.fatherOrSpouseName || '');
    setGender(data.personal.gender || '');
    setMaritalStatus(data.personal.maritalStatus || '');
    setCurrLine1(data.addresses.current?.addressLine1 || '');
    setCurrCity(data.addresses.current?.city || data.customer.city || '');
    setCurrDistrict(data.addresses.current?.district || '');
    setCurrState(data.addresses.current?.state || data.customer.state || '');
    setCurrPincode(data.addresses.current?.pincode || data.customer.pincode || '');
    setResidenceType(data.addresses.current?.residenceType || '');

    if (data.employment) {
      setEmploymentType(data.employment.employmentType);
      setCompanyOrBusinessName(data.employment.companyOrBusinessName || '');
      setDesignation(data.employment.designation || '');
      setWorkExperienceMonths(data.employment.workExperienceMonths?.toString() || '');
      setBusinessVintageMonths(data.employment.businessVintageMonths?.toString() || '');
      setEmpMonthlyIncome(data.employment.monthlyIncome?.toString() || '');
      setEmpAnnualIncome(data.employment.annualIncome?.toString() || '');
      setBusinessTurnover(data.employment.businessTurnover?.toString() || '');
    }

    if (data.financial) {
      setFinMonthlyIncome(data.financial.monthlyIncome?.toString() || '');
      setExistingEmi(data.financial.existingEmi?.toString() || '');
      setExistingLoanCount(data.financial.existingLoanCount?.toString() || '');
      setTotalExistingLoanAmount(data.financial.totalExistingLoanAmount?.toString() || '');
      setMonthlyExpenses(data.financial.monthlyExpenses?.toString() || '');
      setBankName(data.financial.bankName || '');
      setAccountHolderName(data.financial.accountHolderName || '');
      setIfscCode(data.financial.ifscCode || '');
      setAccountType(data.financial.accountType || '');
    }
  }, [profileQuery.data]);

  const onSuccessRefresh = (updated: Awaited<ReturnType<typeof profileService.getProfile>>, msg: string) => {
    queryClient.setQueryData(['customer-profile'], updated);
    updateCustomer(updated.customer);
    setFeedback({ type: 'success', text: msg });
  };

  const personalMutation = useMutation({
    mutationFn: () =>
      profileService.updatePersonal({
        fullName: fullName.trim() || undefined,
        dateOfBirth: dateOfBirth || undefined,
        fatherOrSpouseName: fatherOrSpouseName.trim(),
        gender: (gender || null) as 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY' | null,
        maritalStatus: (maritalStatus || null) as 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED' | null,
        ...(currLine1.trim().length >= 3
          ? {
              currentAddress: {
                addressLine1: currLine1.trim(),
                city: currCity.trim(),
                district: currDistrict.trim() || undefined,
                state: currState.trim(),
                pincode: currPincode.trim(),
                residenceType: (residenceType || null) as 'OWNED' | 'RENTED' | 'PARENTAL' | 'COMPANY_PROVIDED' | null,
              },
              sameAsCurrentAddress: sameAsCurrent,
            }
          : {}),
      }),
    onSuccess: (data) => onSuccessRefresh(data, 'Personal information saved.'),
    onError: (err) => setFeedback({ type: 'error', text: extractErrorMessage(err) }),
  });

  const employmentMutation = useMutation({
    mutationFn: () =>
      profileService.updateEmployment({
        employmentType,
        companyOrBusinessName: companyOrBusinessName.trim() || undefined,
        designation: designation.trim() || undefined,
        workExperienceMonths: workExperienceMonths ? Number(workExperienceMonths) : undefined,
        businessVintageMonths: businessVintageMonths ? Number(businessVintageMonths) : undefined,
        monthlyIncome: empMonthlyIncome ? Number(empMonthlyIncome) : undefined,
        annualIncome: empAnnualIncome ? Number(empAnnualIncome) : undefined,
        businessTurnover: businessTurnover ? Number(businessTurnover) : undefined,
      }),
    onSuccess: (data) => onSuccessRefresh(data, 'Employment information saved.'),
    onError: (err) => setFeedback({ type: 'error', text: extractErrorMessage(err) }),
  });

  const financialMutation = useMutation({
    mutationFn: () =>
      profileService.updateFinancial({
        monthlyIncome: finMonthlyIncome ? Number(finMonthlyIncome) : undefined,
        existingEmi: existingEmi !== '' ? Number(existingEmi) : undefined,
        existingLoanCount: existingLoanCount !== '' ? Number(existingLoanCount) : undefined,
        totalExistingLoanAmount:
          totalExistingLoanAmount !== '' ? Number(totalExistingLoanAmount) : undefined,
        monthlyExpenses: monthlyExpenses !== '' ? Number(monthlyExpenses) : undefined,
        bankName: bankName.trim() || undefined,
        accountHolderName: accountHolderName.trim() || undefined,
        accountNumber: accountNumber.trim() || undefined,
        ifscCode: ifscCode.trim().toUpperCase() || undefined,
        accountType: (accountType || null) as 'SAVINGS' | 'CURRENT' | 'SALARY' | null,
      }),
    onSuccess: (data) => {
      setAccountNumber('');
      onSuccessRefresh(data, 'Financial details saved securely (bank account masked).');
    },
    onError: (err) => setFeedback({ type: 'error', text: extractErrorMessage(err) }),
  });

  if (profileQuery.isLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  const completion = profileQuery.data?.completion;
  const maskedBank = profileQuery.data?.financial?.accountNumberMasked;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-nsc-text">Customer Profile</h1>
          <p className="text-sm text-nsc-muted">
            Keep your personal, employment, and financial details accurate.
          </p>
        </div>
        {completion && (
          <div className="w-full sm:w-56 rounded-lg border border-nsc-border bg-white p-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-nsc-muted font-medium">Completion</span>
              <span className="font-bold text-primary tabular-nums">{completion.percentage}%</span>
            </div>
            <Progress value={completion.percentage} />
          </div>
        )}
      </div>

      {/* Section Tabs (FundSure Segmented Pill style) */}
      <div className="overflow-x-auto pb-1">
        <SegmentedTabs
          value={activeTab}
          onChange={(val) => {
            setActiveTab(val);
            setFeedback(null);
          }}
          tabs={[
            { id: 'personal', label: 'Personal Details' },
            { id: 'employment', label: 'Employment' },
            { id: 'financial', label: 'Financial & Bank' },
          ]}
        />
      </div>

      {feedback && (
        <Alert variant={feedback.type === 'success' ? 'success' : 'error'}>
          {feedback.text}
        </Alert>
      )}

      {profileQuery.data?.personal.sensitiveChangePending && (
        <Alert variant="warning" title="Verification notice">
          You updated sensitive identity fields (
          {profileQuery.data.personal.pendingSensitiveFields.join(', ')}). These may require
          re-verification during KYC.
        </Alert>
      )}

      {activeTab === 'personal' && (
        <Card>
          <CardHeader>
            <CardTitle>Personal Information &amp; Address</CardTitle>
            <CardDescription>
              Changes to Name or Date of Birth are flagged for verification.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="p-name">Full Name</Label>
                <Input id="p-name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="p-father">Father&apos;s / Spouse Name</Label>
                <Input
                  id="p-father"
                  value={fatherOrSpouseName}
                  onChange={(e) => setFatherOrSpouseName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="p-dob">Date of Birth</Label>
                <Input
                  id="p-dob"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="p-gender">Gender</Label>
                  <Select id="p-gender" value={gender} onChange={(e) => setGender(e.target.value)}>
                    <option value="">Select</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                    <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="p-marital">Marital Status</Label>
                  <Select
                    id="p-marital"
                    value={maritalStatus}
                    onChange={(e) => setMaritalStatus(e.target.value)}
                  >
                    <option value="">Select</option>
                    <option value="SINGLE">Single</option>
                    <option value="MARRIED">Married</option>
                    <option value="DIVORCED">Divorced</option>
                    <option value="WIDOWED">Widowed</option>
                  </Select>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-nsc-border">
              <h4 className="text-sm font-semibold text-nsc-text mb-3">Current Address</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Label htmlFor="addr-1">Address Line 1</Label>
                  <Input
                    id="addr-1"
                    placeholder="House / Flat no., Street, Locality"
                    value={currLine1}
                    onChange={(e) => setCurrLine1(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="addr-city">City</Label>
                  <Input
                    id="addr-city"
                    value={currCity}
                    onChange={(e) => setCurrCity(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="addr-dist">District</Label>
                  <Input
                    id="addr-dist"
                    value={currDistrict}
                    onChange={(e) => setCurrDistrict(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="addr-state">State</Label>
                  <Input
                    id="addr-state"
                    value={currState}
                    onChange={(e) => setCurrState(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="addr-pin">Pincode</Label>
                    <Input
                      id="addr-pin"
                      maxLength={6}
                      value={currPincode}
                      onChange={(e) => setCurrPincode(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="addr-res">Residence</Label>
                    <Select
                      id="addr-res"
                      value={residenceType}
                      onChange={(e) => setResidenceType(e.target.value)}
                    >
                      <option value="">Select</option>
                      <option value="OWNED">Owned</option>
                      <option value="RENTED">Rented</option>
                      <option value="PARENTAL">Parental</option>
                      <option value="COMPANY_PROVIDED">Company</option>
                    </Select>
                  </div>
                </div>
              </div>
              <label className="mt-3 flex items-center gap-2 text-xs text-nsc-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={sameAsCurrent}
                  onChange={(e) => setSameAsCurrent(e.target.checked)}
                />
                Permanent address is the same as current address
              </label>
            </div>

            <div className="pt-2">
              <Button
                isLoading={personalMutation.isPending}
                onClick={() => personalMutation.mutate()}
              >
                Save Personal Details
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'employment' && (
        <Card>
          <CardHeader>
            <CardTitle>Employment &amp; Business Details</CardTitle>
            <CardDescription>Used for preliminary loan eligibility assessment.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="emp-type" required>
                  Employment Type
                </Label>
                <Select
                  id="emp-type"
                  value={employmentType}
                  onChange={(e) =>
                    setEmploymentType(e.target.value as typeof employmentType)
                  }
                >
                  <option value="SALARIED">Salaried</option>
                  <option value="SELF_EMPLOYED_PROFESSIONAL">Self-Employed Professional</option>
                  <option value="SELF_EMPLOYED_BUSINESS">Self-Employed Business</option>
                  <option value="OTHER">Other</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="emp-company">
                  {employmentType === 'SALARIED' ? 'Company Name' : 'Business / Practice Name'}
                </Label>
                <Input
                  id="emp-company"
                  value={companyOrBusinessName}
                  onChange={(e) => setCompanyOrBusinessName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="emp-desig">Designation / Role</Label>
                <Input
                  id="emp-desig"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                />
              </div>
              {employmentType === 'SALARIED' ? (
                <div>
                  <Label htmlFor="emp-exp">Total Work Experience (Months)</Label>
                  <Input
                    id="emp-exp"
                    type="number"
                    min={0}
                    value={workExperienceMonths}
                    onChange={(e) => setWorkExperienceMonths(e.target.value)}
                  />
                </div>
              ) : (
                <div>
                  <Label htmlFor="emp-vin">Business Vintage (Months)</Label>
                  <Input
                    id="emp-vin"
                    type="number"
                    min={0}
                    value={businessVintageMonths}
                    onChange={(e) => setBusinessVintageMonths(e.target.value)}
                  />
                </div>
              )}
              <div>
                <Label htmlFor="emp-mi">Monthly Income (INR)</Label>
                <Input
                  id="emp-mi"
                  type="number"
                  min={0}
                  value={empMonthlyIncome}
                  onChange={(e) => setEmpMonthlyIncome(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="emp-ai">Annual Income (INR)</Label>
                <Input
                  id="emp-ai"
                  type="number"
                  min={0}
                  value={empAnnualIncome}
                  onChange={(e) => setEmpAnnualIncome(e.target.value)}
                />
              </div>
              {employmentType !== 'SALARIED' && (
                <div>
                  <Label htmlFor="emp-turn">Annual Business Turnover (INR)</Label>
                  <Input
                    id="emp-turn"
                    type="number"
                    min={0}
                    value={businessTurnover}
                    onChange={(e) => setBusinessTurnover(e.target.value)}
                  />
                </div>
              )}
            </div>
            <Button
              isLoading={employmentMutation.isPending}
              onClick={() => employmentMutation.mutate()}
            >
              Save Employment Details
            </Button>
          </CardContent>
        </Card>
      )}

      {activeTab === 'financial' && (
        <Card>
          <CardHeader>
            <CardTitle>Financial &amp; Bank Details</CardTitle>
            <CardDescription>
              Bank account numbers are masked immediately and never stored or displayed in full here.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fin-mi">Monthly Net Income (INR)</Label>
                <Input
                  id="fin-mi"
                  type="number"
                  min={0}
                  value={finMonthlyIncome}
                  onChange={(e) => setFinMonthlyIncome(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="fin-exp">Monthly Expenses (INR)</Label>
                <Input
                  id="fin-exp"
                  type="number"
                  min={0}
                  value={monthlyExpenses}
                  onChange={(e) => setMonthlyExpenses(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="fin-emi">Total Existing Monthly EMI (INR)</Label>
                <Input
                  id="fin-emi"
                  type="number"
                  min={0}
                  value={existingEmi}
                  onChange={(e) => setExistingEmi(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="fin-cnt">Existing Loan Count</Label>
                <Input
                  id="fin-cnt"
                  type="number"
                  min={0}
                  value={existingLoanCount}
                  onChange={(e) => setExistingLoanCount(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="fin-tot">Total Existing Loan Balance (INR)</Label>
                <Input
                  id="fin-tot"
                  type="number"
                  min={0}
                  value={totalExistingLoanAmount}
                  onChange={(e) => setTotalExistingLoanAmount(e.target.value)}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-nsc-border">
              <h4 className="text-sm font-semibold text-nsc-text mb-3">
                Primary Bank Account Reference
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="b-name">Bank Name</Label>
                  <Input
                    id="b-name"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="b-holder">Account Holder Name</Label>
                  <Input
                    id="b-holder"
                    value={accountHolderName}
                    onChange={(e) => setAccountHolderName(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="b-num">
                    Account Number {maskedBank ? `(Saved: ${maskedBank})` : ''}
                  </Label>
                  <Input
                    id="b-num"
                    placeholder="Enter new account number to update"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="b-ifsc">IFSC Code</Label>
                    <Input
                      id="b-ifsc"
                      maxLength={11}
                      placeholder="SBIN0001234"
                      value={ifscCode}
                      onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                    />
                  </div>
                  <div>
                    <Label htmlFor="b-type">Account Type</Label>
                    <Select
                      id="b-type"
                      value={accountType}
                      onChange={(e) => setAccountType(e.target.value)}
                    >
                      <option value="">Select</option>
                      <option value="SAVINGS">Savings</option>
                      <option value="SALARY">Salary</option>
                      <option value="CURRENT">Current</option>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            <Button
              isLoading={financialMutation.isPending}
              onClick={() => financialMutation.mutate()}
            >
              Save Financial Details
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
