import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { LoanCategory } from '../models/LoanCategory.js';
import { LoanProduct } from '../models/LoanProduct.js';
import { Faq } from '../models/Faq.js';

const CATEGORIES = [
  {
    slug: 'personal-finance',
    name: 'Personal Finance',
    description: 'Flexible financing options for salaried and professional individuals.',
    icon: 'wallet',
    accent: 'blue' as const,
    sortOrder: 1,
  },
  {
    slug: 'business-finance',
    name: 'Business Finance',
    description: 'Working capital, MSME, machinery, and expansion loans for businesses.',
    icon: 'briefcase',
    accent: 'teal' as const,
    sortOrder: 2,
  },
  {
    slug: 'property-finance',
    name: 'Property Finance',
    description: 'Home loans, balance transfers, LAP, plot, and construction financing.',
    icon: 'home',
    accent: 'amber' as const,
    sortOrder: 3,
  },
  {
    slug: 'vehicle-finance',
    name: 'Vehicle Finance',
    description: 'Financing for new/used cars, two-wheelers, EVs, and commercial vehicles.',
    icon: 'car',
    accent: 'rose' as const,
    sortOrder: 4,
  },
  {
    slug: 'other-finance',
    name: 'Other Finance',
    description: 'Education, gold, agriculture, medical, and securities-backed options.',
    icon: 'layers',
    accent: 'indigo' as const,
    sortOrder: 5,
  },
];

const PRODUCTS = [
  // Personal Finance
  {
    slug: 'personal-loan',
    categorySlug: 'personal-finance',
    name: 'Personal Loan',
    shortDescription: 'Unsecured funding for personal needs through partner lenders.',
    description: 'Explore unsecured personal loan options tailored to your income profile and repayment capacity through authorized lending partners.',
    requiredDocuments: ['PAN Card', 'Address Proof', 'Last 3 Months Salary Slips', 'Last 6 Months Bank Statement'],
    eligibilityCriteria: ['Age 21–60 years', 'Regular salaried or self-employed income', 'Valid KYC documents'],
  },
  {
    slug: 'salary-loan',
    categorySlug: 'personal-finance',
    name: 'Salary Loan',
    shortDescription: 'Short-to-medium term financing designed for salaried employees.',
    description: 'Designed for salaried professionals with steady monthly income credits looking for predictable EMI repayments.',
    requiredDocuments: ['PAN Card', 'Identity & Address Proof', 'Salary Slips', 'Bank Statement'],
    eligibilityCriteria: ['Salaried employee', 'Active salary bank account', 'Minimum work experience per lender policy'],
  },
  {
    slug: 'professional-loan',
    categorySlug: 'personal-finance',
    name: 'Professional Loan',
    shortDescription: 'Dedicated financing for doctors, CAs, architects, and consultants.',
    description: 'Special loan programs offered by select lenders for qualified self-employed professionals.',
    requiredDocuments: ['PAN Card', 'Professional Qualification Certificate', 'ITR (Last 2 Years)', 'Bank Statement'],
    eligibilityCriteria: ['Registered practicing professional', 'Active practice vintage per lender norms'],
  },
  // Business Finance
  {
    slug: 'business-loan',
    categorySlug: 'business-finance',
    name: 'Business Loan',
    shortDescription: 'Capital support for day-to-day operations and growth.',
    description: 'Compare secured and unsecured business loan offerings from multiple partner lenders in one place.',
    requiredDocuments: ['PAN Card', 'Business Registration / GST', 'ITR & Financials', 'Last 12 Months Bank Statement'],
    eligibilityCriteria: ['Registered business entity', 'Consistent business cashflows'],
  },
  {
    slug: 'msme-loan',
    categorySlug: 'business-finance',
    name: 'MSME Loan',
    shortDescription: 'Structured financing tailored for Micro, Small & Medium Enterprises.',
    description: 'Funding solutions for Udyam-registered MSMEs to manage inventory, receivables, and capacity upgrades.',
    requiredDocuments: ['Udyam Registration', 'GST Certificate', 'Financial Statements', 'Bank Statement'],
    eligibilityCriteria: ['Active MSME entity', 'Udyam / GST documentation'],
  },
  {
    slug: 'working-capital-loan',
    categorySlug: 'business-finance',
    name: 'Working Capital Loan',
    shortDescription: 'Bridge cashflow gaps and keep business cycles running smoothly.',
    description: 'Overdraft, cash credit, and short-term working capital lines offered by lending partners.',
    requiredDocuments: ['GST Returns', 'Financial Statements', 'KYC Documents', 'Bank Statements'],
    eligibilityCriteria: ['Operating business with regular turnover'],
  },
  {
    slug: 'machinery-loan',
    categorySlug: 'business-finance',
    name: 'Machinery Loan',
    shortDescription: 'Acquire or upgrade industrial equipment and machinery.',
    description: 'Asset-linked funding to help manufacturing and service businesses purchase modern equipment.',
    requiredDocuments: ['Machinery Quotation', 'GST Certificate', 'ITR & Financials', 'Bank Statements'],
    eligibilityCriteria: ['Operating enterprise with equipment requirement'],
  },
  {
    slug: 'business-expansion-loan',
    categorySlug: 'business-finance',
    name: 'Business Expansion Loan',
    shortDescription: 'Scale branches, product lines, or operational capacity.',
    description: 'Medium-to-long-term growth capital structured according to business projections and lender terms.',
    requiredDocuments: ['Expansion Plan', 'Financial Statements', 'GST & Registration', 'Bank Statements'],
    eligibilityCriteria: ['Established business vintage', 'Audited/declared financials'],
  },
  // Property Finance
  {
    slug: 'home-loan',
    categorySlug: 'property-finance',
    name: 'Home Loan',
    shortDescription: 'Long-tenure financing to purchase your residential property.',
    description: 'Compare home loan options across multiple housing finance companies and banks through NSC.',
    requiredDocuments: ['PAN Card', 'Address Proof', 'Income Proof', 'Property Documents'],
    eligibilityCriteria: ['Clear property title', 'Income stability per lender criteria'],
  },
  {
    slug: 'home-loan-balance-transfer',
    categorySlug: 'property-finance',
    name: 'Home Loan Balance Transfer',
    shortDescription: 'Transfer an existing home loan for better terms or top-up.',
    description: 'Review refinancing options from partner lenders to optimize interest structure or tenure.',
    requiredDocuments: ['Existing Loan Statement', 'Foreclosure Letter', 'Income Proof', 'Property Copy'],
    eligibilityCriteria: ['Active home loan with clean repayment track'],
  },
  {
    slug: 'loan-against-property',
    categorySlug: 'property-finance',
    name: 'Loan Against Property',
    shortDescription: 'Unlock funds against residential or commercial property.',
    description: 'Secured high-value financing backed by owned property collateral for business or personal needs.',
    requiredDocuments: ['Property Title Deeds', 'Property Tax Receipts', 'Income Proof', 'KYC'],
    eligibilityCriteria: ['Owned marketable property', 'Clean repayment capacity'],
  },
  {
    slug: 'construction-loan',
    categorySlug: 'property-finance',
    name: 'Construction Loan',
    shortDescription: 'Stage-wise disbursement funding for building your home.',
    description: 'Tranche-based financing linked to approved construction milestones and technical inspection.',
    requiredDocuments: ['Plot Ownership Proof', 'Approved Building Plan', 'Cost Estimate', 'Income Proof'],
    eligibilityCriteria: ['Approved municipal building plan'],
  },
  {
    slug: 'plot-loan',
    categorySlug: 'property-finance',
    name: 'Plot Loan',
    shortDescription: 'Finance the purchase of residential plots through lenders.',
    description: 'Explore plot acquisition loan programs subject to lender zoning and title verification.',
    requiredDocuments: ['Plot Title Documents', 'Sale Agreement', 'KYC & Income Proof'],
    eligibilityCriteria: ['Approved residential layout plot'],
  },
  // Vehicle Finance
  {
    slug: 'new-car-loan',
    categorySlug: 'vehicle-finance',
    name: 'New Car Loan',
    shortDescription: 'Convenient financing for purchasing a brand-new car.',
    description: 'Compare partner lender auto loan terms covering ex-showroom or on-road quotations.',
    requiredDocuments: ['Vehicle Quotation', 'PAN Card', 'Address Proof', 'Income Proof'],
    eligibilityCriteria: ['Valid KYC & steady income source'],
  },
  {
    slug: 'used-car-loan',
    categorySlug: 'vehicle-finance',
    name: 'Used Car Loan',
    shortDescription: 'Financing support for certified pre-owned vehicles.',
    description: 'Pre-owned car financing based on vehicle valuation, RC age, and lender guidelines.',
    requiredDocuments: ['RC Copy', 'Insurance Copy', 'KYC & Income Proof'],
    eligibilityCriteria: ['Eligible vehicle age & valuation'],
  },
  {
    slug: 'two-wheeler-loan',
    categorySlug: 'vehicle-finance',
    name: 'Two Wheeler Loan',
    shortDescription: 'Easy installment options for scooters and motorcycles.',
    description: 'Quick financing options for daily commute two-wheelers through partner lenders.',
    requiredDocuments: ['Dealer Quotation', 'Identity & Address Proof', 'Income Proof'],
    eligibilityCriteria: ['Age 18–65 years per lender norms'],
  },
  {
    slug: 'commercial-vehicle-loan',
    categorySlug: 'vehicle-finance',
    name: 'Commercial Vehicle Loan',
    shortDescription: 'Funding for trucks, buses, taxis, and fleet vehicles.',
    description: 'Support for logistics operators and fleet owners looking to acquire commercial vehicles.',
    requiredDocuments: ['Vehicle Quotation / RC', 'Business Proof', 'Bank Statement', 'KYC'],
    eligibilityCriteria: ['Transport / commercial experience per lender norms'],
  },
  {
    slug: 'electric-vehicle-loan',
    categorySlug: 'vehicle-finance',
    name: 'Electric Vehicle Loan',
    shortDescription: 'Dedicated financing options for electric cars and scooters.',
    description: 'Explore EV financing programs offered by participating banks and NBFCs.',
    requiredDocuments: ['EV Dealer Quotation', 'PAN & Address Proof', 'Income Proof'],
    eligibilityCriteria: ['Eligible electric vehicle model'],
  },
  // Other Finance
  {
    slug: 'education-loan',
    categorySlug: 'other-finance',
    name: 'Education Loan',
    shortDescription: 'Fund higher education in India or abroad with co-applicant.',
    description: 'Support tuition, hostel, and course expenses for recognized domestic or international institutions.',
    requiredDocuments: ['Admission Letter', 'Fee Structure', 'Student & Co-Applicant KYC', 'Income Proof'],
    eligibilityCriteria: ['Confirmed admission to recognized course'],
  },
  {
    slug: 'gold-loan',
    categorySlug: 'other-finance',
    name: 'Gold Loan',
    shortDescription: 'Secured short-term funds against eligible gold ornaments.',
    description: 'Explore regulated gold loan options with transparent valuation and safekeeping by lenders.',
    requiredDocuments: ['PAN Card', 'Identity & Address Proof'],
    eligibilityCriteria: ['Eligible gold purity per lender norms'],
  },
  {
    slug: 'agriculture-loan',
    categorySlug: 'other-finance',
    name: 'Agriculture Loan',
    shortDescription: 'Financing for crop, equipment, and allied farm activities.',
    description: 'Agricultural and rural finance options facilitated through participating lending institutions.',
    requiredDocuments: ['Land Records', 'KYC Documents', 'Activity Details'],
    eligibilityCriteria: ['Active agricultural activity'],
  },
  {
    slug: 'loan-against-securities',
    categorySlug: 'other-finance',
    name: 'Loan Against Securities',
    shortDescription: 'Borrow against eligible shares, mutual funds, or bonds.',
    description: 'Access liquidity without selling long-term investments, subject to approved securities list.',
    requiredDocuments: ['Demat / CAS Statement', 'PAN & KYC', 'Bank Statement'],
    eligibilityCriteria: ['Lender-approved pledged securities'],
  },
  {
    slug: 'medical-loan',
    categorySlug: 'other-finance',
    name: 'Medical Loan',
    shortDescription: 'Manage planned or emergency healthcare expenses smoothly.',
    description: 'Flexible personal financing facilitated through partner lenders for medical treatments.',
    requiredDocuments: ['PAN Card', 'Address Proof', 'Income Proof', 'Hospital Estimate (if requested)'],
    eligibilityCriteria: ['Regular income & KYC verification'],
  },
  {
    slug: 'other-loan-products',
    categorySlug: 'other-finance',
    name: 'Other Loan Products',
    shortDescription: 'Custom financing requirements reviewed with partner lenders.',
    description: 'Submit your unique requirement and the NSC team will evaluate suitable authorized lending options.',
    requiredDocuments: ['PAN Card', 'Identity & Address Proof', 'Supporting Documents'],
    eligibilityCriteria: ['Subject to individual lender assessment'],
  },
];

const FAQS = [
  {
    question: 'Is Namah Siddham Corporation (NSC) a bank or NBFC?',
    answer:
      'No. Namah Siddham Corporation Private Limited operates as a Multi-Lender DSA and loan facilitation platform based in Bhopal, Madhya Pradesh. All loan approvals, interest rates, sanctions, and disbursements are decided strictly by the respective authorized lending institutions.',
    category: 'General',
    sortOrder: 1,
  },
  {
    question: 'Does NSC share my personal documents without permission?',
    answer:
      'No. Your personal data and documents are never shared with any lending partner until you provide explicit lender data-sharing consent. Every consent action is recorded with a timestamp and version inside your Privacy & Consent settings.',
    category: 'Privacy',
    sortOrder: 2,
  },
  {
    question: 'Are interest rates and loan eligibility guaranteed on the calculator?',
    answer:
      'No. The EMI and eligibility calculators provide preliminary estimates only for planning purposes. Actual loan amounts, interest rates, fees, and approval terms are determined solely by the lender after formal verification and underwriting.',
    category: 'Loans',
    sortOrder: 3,
  },
  {
    question: 'How do I verify my mobile number and email address?',
    answer:
      'After registering, verify your mobile number or email using a 6-digit OTP. You can always check your verification status inside the Customer Dashboard and manage active signed-in devices from Security settings.',
    category: 'Account',
    sortOrder: 4,
  },
];

async function run() {
  await connectDatabase();

  for (const cat of CATEGORIES) {
    await LoanCategory.findOneAndUpdate(
      { slug: cat.slug },
      { $setOnInsert: { ...cat, isActive: true } },
      { upsert: true, new: true }
    );
  }

  for (let i = 0; i < PRODUCTS.length; i++) {
    const product = PRODUCTS[i];
    await LoanProduct.findOneAndUpdate(
      { slug: product.slug },
      {
        $setOnInsert: {
          ...product,
          sortOrder: i + 1,
          isActive: true,
          isApproved: true,
        },
      },
      { upsert: true, new: true }
    );
  }

  const existingFaqs = await Faq.countDocuments();
  if (existingFaqs === 0) {
    await Faq.insertMany(FAQS);
  }

  console.log(
    `Seeded ${CATEGORIES.length} categories, ${PRODUCTS.length} products, and FAQs cleanly.`
  );
  await disconnectDatabase();
}

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
