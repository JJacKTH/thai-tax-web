import React, { useState, useEffect } from 'react';
import { Calculator, Coins, Banknote, RefreshCcw, Info, ChevronDown, ChevronUp, User, Shield, Home, Heart, Wallet, Printer, FileText } from 'lucide-react';

// --- STYLES & FONTS ---
// นำเข้าฟอนต์ IBM Plex Sans Thai เพื่อความทันสมัยและอ่านง่าย
const fontLink = document.createElement('link');
fontLink.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@300;400;500;600;700&display=swap';
fontLink.rel = 'stylesheet';
document.head.appendChild(fontLink);

// --- COMPONENTS (Moved outside to fix focus issues) ---

const InputGroup = ({ title, icon: Icon, children, className = "" }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden ${className}`}>
    <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex items-center">
      <div className="p-2 bg-white rounded-lg border border-slate-100 shadow-sm mr-3">
        <Icon className="w-5 h-5 text-[#0F172A]" /> 
      </div>
      <h3 className="font-semibold text-[#0F172A] text-lg">{title}</h3>
    </div>
    <div className="p-6 space-y-5">
      {children}
    </div>
  </div>
);

const NumberInput = ({ label, value, onChange, placeholder, subtext }) => (
  <div className="relative group">
    <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
    <div className="relative">
        <input
            type="number"
            value={value === 0 ? '' : value} 
            onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-[#0F172A] focus:ring-1 focus:ring-[#0F172A] outline-none transition-all text-slate-900 placeholder:text-slate-300 font-medium"
            placeholder={placeholder || "0"}
        />
        <div className="absolute right-3 top-3 text-slate-400 text-sm pointer-events-none">บาท</div>
    </div>
    {subtext && <p className="text-xs text-slate-500 mt-1.5 flex items-center"><Info className="w-3 h-3 mr-1"/>{subtext}</p>}
  </div>
);

// --- MAIN APP ---

const App = () => {
  // --- STATE ---
  // รายได้
  const [salary, setSalary] = useState(30000);
  const [bonus, setBonus] = useState(0);

  // 1. ลดหย่อนส่วนตัวและครอบครัว
  const [hasSpouse, setHasSpouse] = useState(false);
  const [childrenCount, setChildrenCount] = useState(0); 
  const [parentsCount, setParentsCount] = useState(0);

  // 2. ประกันและการออม (กลุ่ม 100k)
  const [socialSecurity, setSocialSecurity] = useState(null); // null = auto
  const [lifeInsurance, setLifeInsurance] = useState(0);
  const [healthInsurance, setHealthInsurance] = useState(0);

  // 3. ลงทุนเกษียณ (กลุ่ม 500k)
  const [providentFund, setProvidentFund] = useState(0); 
  const [ssf, setSsf] = useState(0);
  const [rmf, setRmf] = useState(0);
  const [thaiEsg, setThaiEsg] = useState(0);

  // 4. อสังหาฯ และ กระตุ้นเศรษฐกิจ
  const [mortgageInterest, setMortgageInterest] = useState(0);
  const [easyReceipt, setEasyReceipt] = useState(0); 

  // 5. บริจาค
  const [donation, setDonation] = useState(0);
  const [donationEdu, setDonationEdu] = useState(0); 

  // UI State
  const [showDeductions, setShowDeductions] = useState(true);
  const [result, setResult] = useState({
    totalIncome: 0,
    expenses: 0,
    totalDeductions: 0,
    netTaxableIncome: 0,
    taxPayable: 0,
    taxBrackets: []
  });

  // --- HELPERS ---
  const formatTHB = (amount) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handlePrint = () => {
    window.print();
  };

  // --- CALCULATION LOGIC ---
  const calculateTax = () => {
    const annualSalary = salary * 12;
    const totalIncome = annualSalary + bonus;

    // 1. ค่าใช้จ่าย (50% ไม่เกิน 100,000)
    const expenses = Math.min(totalIncome * 0.5, 100000);

    // 2. คำนวณลดหย่อน
    const dedPersonal = 60000;
    const dedSpouse = hasSpouse ? 60000 : 0;
    const dedChildren = childrenCount * 30000;
    const dedParents = parentsCount * 30000;

    let dedSSO = 0;
    if (socialSecurity !== null) {
      dedSSO = socialSecurity;
    } else {
      const monthlySSO = Math.min(salary, 15000) * 0.05;
      dedSSO = Math.min(monthlySSO * 12, 9000); 
    }

    const allowableHealth = Math.min(healthInsurance, 25000);
    const dedInsurance = Math.min(lifeInsurance + allowableHealth, 100000);

    const allowablePVD = Math.min(providentFund, totalIncome * 0.15, 500000);
    const allowableSSF = Math.min(ssf, totalIncome * 0.30, 200000);
    const allowableRMF = Math.min(rmf, totalIncome * 0.30, 500000);
    const dedRetirement = Math.min(allowablePVD + allowableSSF + allowableRMF, 500000);
    const dedThaiESG = Math.min(thaiEsg, totalIncome * 0.30, 300000);

    const dedMortgage = Math.min(mortgageInterest, 100000);
    const dedEasyReceipt = Math.min(easyReceipt, 50000);

    const totalDeductionsPreDonation = 
      dedPersonal + dedSpouse + dedChildren + dedParents + 
      dedSSO + dedInsurance + dedRetirement + dedThaiESG + 
      dedMortgage + dedEasyReceipt;

    const incomeAfterPreDonation = Math.max(0, totalIncome - expenses - totalDeductionsPreDonation);

    const dedDonationEdu = donationEdu * 2;
    const dedDonationGen = donation;
    const maxDonation = incomeAfterPreDonation * 0.10;
    const totalDonationClaim = Math.min(dedDonationEdu + dedDonationGen, maxDonation);

    const totalDeductions = totalDeductionsPreDonation + totalDonationClaim;
    const netTaxableIncome = Math.max(0, totalIncome - expenses - totalDeductions);

    let tax = 0;
    let remainingIncome = netTaxableIncome;
    const brackets = [
      { limit: 150000, rate: 0, label: '0 - 150,000' },
      { limit: 150000, rate: 0.05, label: '150,001 - 300,000' },
      { limit: 200000, rate: 0.10, label: '300,001 - 500,000' },
      { limit: 250000, rate: 0.15, label: '500,001 - 750,000' },
      { limit: 250000, rate: 0.20, label: '750,001 - 1,000,000' },
      { limit: 1000000, rate: 0.25, label: '1,000,001 - 2,000,000' },
      { limit: 3000000, rate: 0.30, label: '2,000,001 - 5,000,000' },
      { limit: Infinity, rate: 0.35, label: '5,000,001 ขึ้นไป' }
    ];

    const taxDetails = [];
    brackets.forEach(bracket => {
      if (remainingIncome > 0) {
        const taxable = bracket.limit === Infinity ? remainingIncome : Math.min(remainingIncome, bracket.limit);
        const taxAmt = taxable * bracket.rate;
        tax += taxAmt;
        taxDetails.push({ ...bracket, amount: taxable, tax: taxAmt });
        remainingIncome -= taxable;
      } else {
        taxDetails.push({ ...bracket, amount: 0, tax: 0 });
      }
    });

    setResult({
      totalIncome,
      expenses,
      totalDeductions,
      netTaxableIncome,
      taxPayable: tax,
      taxBrackets: taxDetails
    });
  };

  useEffect(() => {
    calculateTax();
  }, [salary, bonus, hasSpouse, childrenCount, parentsCount, socialSecurity, lifeInsurance, healthInsurance, providentFund, ssf, rmf, thaiEsg, mortgageInterest, easyReceipt, donation, donationEdu]);

  return (
    <div className="min-h-screen bg-slate-50 font-['IBM_Plex_Sans_Thai'] text-slate-800 pb-12 print:bg-white print:p-0">
      
      {/* CSS for Printing */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          .print-break-inside-avoid { break-inside: avoid; }
          body { background: white; font-size: 12pt; }
          .shadow-xl, .shadow-sm, .shadow-lg { box-shadow: none !important; border: 1px solid #ddd !important; }
        }
      `}</style>

      {/* Header - Navy Blue */}
      <div className="bg-[#0F172A] text-white pt-10 pb-24 px-4 sm:px-6 relative overflow-hidden no-print">
         <div className="absolute top-0 right-0 w-96 h-96 bg-white opacity-5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
         <div className="max-w-5xl mx-auto relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-center">
                <div className="flex items-center mb-4 md:mb-0">
                    <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm mr-4">
                         <Calculator className="w-8 h-8 text-blue-200" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">คำนวณภาษีเงินได้ 2568</h1>
                        <p className="text-blue-200 mt-1 font-light">วางแผนภาษีอย่างมืออาชีพ แม่นยำ และเชื่อถือได้</p>
                    </div>
                </div>
                <div className="hidden md:block text-right text-blue-200 text-sm">
                    <p>อัปเดตล่าสุด: มกราคม 2569</p>
                    <p>อัตราภาษี: แบบขั้นบันได</p>
                </div>
            </div>
         </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-16 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs (Hidden on Print) */}
          <div className="lg:col-span-7 space-y-6 no-print">
            
            {/* 1. รายได้ */}
            <InputGroup title="รายได้ (Income)" icon={Banknote}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <NumberInput label="เงินเดือน (ต่อเดือน)" value={salary} onChange={setSalary} />
                <NumberInput label="โบนัส (ทั้งปี)" value={bonus} onChange={setBonus} />
              </div>
            </InputGroup>

            {/* Toggle Deductions */}
            <div className="flex items-center justify-between py-3 px-1">
              <h3 className="font-semibold text-[#0F172A]">รายการลดหย่อนภาษี</h3>
              <button onClick={() => setShowDeductions(!showDeductions)} className="text-sm text-[#0F172A] font-medium flex items-center hover:opacity-80 transition-opacity bg-white px-4 py-2 rounded-full shadow-sm border border-slate-200">
                {showDeductions ? 'ซ่อนรายการ' : 'แสดงรายการ'}
                {showDeductions ? <ChevronUp className="w-4 h-4 ml-2" /> : <ChevronDown className="w-4 h-4 ml-2" />}
              </button>
            </div>

            {showDeductions && (
              <div className="space-y-6 animate-in slide-in-from-top-4 duration-300">
                
                {/* 2. ครอบครัว */}
                <InputGroup title="ส่วนตัวและครอบครัว" icon={User}>
                  <div className="flex items-center space-x-3 mb-2 p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <input 
                      type="checkbox" 
                      id="spouse" 
                      checked={hasSpouse} 
                      onChange={(e) => setHasSpouse(e.target.checked)}
                      className="w-5 h-5 text-[#0F172A] rounded focus:ring-[#0F172A] border-gray-300"
                    />
                    <label htmlFor="spouse" className="text-sm font-medium text-slate-700 cursor-pointer">คู่สมรส (จดทะเบียนและไม่มีรายได้)</label>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <NumberInput label="จำนวนบุตร (คน)" value={childrenCount} onChange={setChildrenCount} subtext="คนละ 30,000 บาท" />
                    <NumberInput label="อุปการะบิดามารดา (คน)" value={parentsCount} onChange={setParentsCount} subtext="คนละ 30,000 บาท" />
                  </div>
                </InputGroup>

                {/* 3. ประกันและการออม */}
                <InputGroup title="ประกันและการออม" icon={Shield}>
                  <div className="space-y-4">
                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                        <div className="flex justify-between items-center mb-2">
                            <label className="text-sm font-semibold text-slate-700">ประกันสังคม</label>
                            <button onClick={() => setSocialSecurity(socialSecurity === null ? 0 : null)} className="text-xs text-[#0F172A] underline hover:text-blue-600">
                                {socialSecurity === null ? "แก้ไขยอดเอง" : "กลับไปคำนวณอัตโนมัติ"}
                            </button>
                        </div>
                        <input
                            type="number"
                            value={socialSecurity === null ? (Math.min(salary, 15000) * 0.05 * 12) : socialSecurity}
                            disabled={socialSecurity === null}
                            onChange={(e) => setSocialSecurity(Number(e.target.value))}
                            className={`w-full px-4 py-3 rounded-lg border transition-all font-medium ${socialSecurity === null ? 'bg-slate-200/50 text-slate-500 border-transparent' : 'bg-white border-slate-300 focus:ring-1 focus:ring-[#0F172A] text-slate-900'}`}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <NumberInput label="ประกันชีวิตทั่วไป" value={lifeInsurance} onChange={setLifeInsurance} subtext="รวมสุขภาพไม่เกิน 100k" />
                      <NumberInput label="ประกันสุขภาพ" value={healthInsurance} onChange={setHealthInsurance} subtext="เฉพาะส่วนนี้ไม่เกิน 25k" />
                    </div>
                  </div>
                </InputGroup>

                {/* 4. กองทุนเกษียณ */}
                <InputGroup title="การลงทุนเพื่อเกษียณ" icon={Wallet}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <NumberInput label="กองทุนสำรองเลี้ยงชีพ (PVD)" value={providentFund} onChange={setProvidentFund} subtext="≤ 15% รายได้ / ≤ 500k" />
                     <NumberInput label="กองทุน RMF" value={rmf} onChange={setRmf} subtext="≤ 30% รายได้ / ≤ 500k" />
                     <NumberInput label="กองทุน SSF" value={ssf} onChange={setSsf} subtext="≤ 30% รายได้ / ≤ 200k" />
                     <NumberInput label="Thai ESG (ใหม่)" value={thaiEsg} onChange={setThaiEsg} subtext="แยกวงเงิน สูงสุด 300k" />
                  </div>
                </InputGroup>

                {/* 5. อสังหา & รัฐ */}
                <InputGroup title="อสังหาฯ และโครงการรัฐ" icon={Home}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <NumberInput label="ดอกเบี้ยบ้าน" value={mortgageInterest} onChange={setMortgageInterest} subtext="สูงสุด 100,000" />
                    <NumberInput label="Easy E-Receipt (2568)" value={easyReceipt} onChange={setEasyReceipt} subtext="สูงสุด 50,000" />
                  </div>
                </InputGroup>

                {/* 6. บริจาค */}
                <InputGroup title="เงินบริจาค" icon={Heart}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <NumberInput label="บริจาคทั่วไป" value={donation} onChange={setDonation} subtext="ลดหย่อนตามจริง" />
                    <NumberInput label="บริจาคการศึกษา/กีฬา/รพ." value={donationEdu} onChange={setDonationEdu} subtext="ลดหย่อนได้ 2 เท่า" />
                  </div>
                </InputGroup>

                <button 
                  onClick={() => {
                    setSalary(0); setBonus(0); setHasSpouse(false); setChildrenCount(0); setParentsCount(0);
                    setLifeInsurance(0); setHealthInsurance(0); setProvidentFund(0); setSsf(0); setRmf(0); setThaiEsg(0);
                    setMortgageInterest(0); setEasyReceipt(0); setDonation(0); setDonationEdu(0);
                  }}
                  className="w-full py-4 rounded-xl border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all font-medium flex items-center justify-center gap-2"
                >
                  <RefreshCcw className="w-4 h-4" /> ล้างข้อมูลทั้งหมด
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Result (Printable Area) */}
          <div className="lg:col-span-5 space-y-6 print:w-full print:col-span-12">
             <div className="sticky top-6 print:static">
                
                {/* Result Card */}
                <div className="bg-[#0F172A] text-white rounded-2xl shadow-xl overflow-hidden print:shadow-none print:border print:border-slate-900 print:text-black print:bg-white">
                  <div className="p-8 relative">
                     {/* Print only header */}
                     <div className="hidden print:block mb-6 text-center border-b border-slate-200 pb-4">
                        <h1 className="text-2xl font-bold text-slate-900">สรุปรายการคำนวณภาษี ปี 2568</h1>
                        <p className="text-slate-500 text-sm">จัดทำเมื่อ: {new Date().toLocaleDateString('th-TH')}</p>
                     </div>

                     <div className="flex justify-between items-start mb-2">
                        <h2 className="text-blue-200 text-sm font-medium uppercase tracking-wider print:text-slate-500">ภาษีที่ต้องชำระ (Tax Payable)</h2>
                        <button onClick={handlePrint} className="no-print bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-colors" title="พิมพ์ / บันทึก PDF">
                            <Printer className="w-5 h-5" />
                        </button>
                     </div>
                     
                     <div className="text-5xl font-bold mb-6 tracking-tight flex items-baseline print:text-slate-900">
                        {formatTHB(result.taxPayable)}
                        <span className="text-lg font-normal text-blue-300 ml-2 print:text-slate-500">บาท/ปี</span>
                     </div>
                  
                     <div className="grid grid-cols-2 gap-6 pt-6 border-t border-white/10 print:border-slate-200">
                        <div>
                           <div className="text-xs text-blue-300 mb-1 print:text-slate-500">เงินได้สุทธิ (Net Income)</div>
                           <div className="text-xl font-medium print:text-slate-900">{formatTHB(result.netTaxableIncome)}</div>
                        </div>
                        <div>
                           <div className="text-xs text-blue-300 mb-1 print:text-slate-500">ฐานภาษีสูงสุด (Bracket)</div>
                           <div className="text-xl font-medium text-emerald-400 print:text-slate-900">
                              {result.taxBrackets.findLast(b => b.amount > 0)?.rate * 100 || 0}%
                           </div>
                        </div>
                     </div>
                  </div>
                  
                  {/* Detailed Breakdown */}
                  <div className="bg-white p-6 text-slate-800 print:border-t print:border-slate-200">
                     <h3 className="font-semibold text-[#0F172A] mb-4 flex items-center">
                        <FileText className="w-5 h-5 mr-2" />
                        สรุปรายการ
                     </h3>
                     <div className="space-y-3 text-sm">
                        <div className="flex justify-between items-center py-1">
                           <span className="text-slate-600">รายได้รวมทั้งปี</span>
                           <span className="font-semibold text-slate-900">{formatTHB(result.totalIncome)}</span>
                        </div>
                        <div className="flex justify-between items-center py-1">
                           <span className="text-slate-500">(-) ค่าใช้จ่าย (50%)</span>
                           <span className="text-red-600 font-medium">{formatTHB(result.expenses)}</span>
                        </div>
                        <div className="flex justify-between items-center py-1">
                           <span className="text-slate-500">(-) รายการลดหย่อนรวม</span>
                           <span className="text-red-600 font-medium">{formatTHB(result.totalDeductions)}</span>
                        </div>
                        
                        {/* Print only breakdown details */}
                        <div className="hidden print:block ml-4 space-y-1 text-xs text-slate-400 border-l-2 border-slate-100 pl-2 my-2">
                           <div className="flex justify-between"><span>- ส่วนตัว/ครอบครัว</span><span>{formatTHB(60000 + (hasSpouse?60000:0) + (childrenCount*30000) + (parentsCount*30000))}</span></div>
                           <div className="flex justify-between"><span>- ประกัน/ออม</span><span>{formatTHB((socialSecurity || 0) + Math.min(lifeInsurance+healthInsurance, 100000))}</span></div>
                           <div className="flex justify-between"><span>- กองทุนเกษียณ</span><span>{formatTHB(Math.min(providentFund+ssf+rmf, 500000) + Math.min(thaiEsg, 300000))}</span></div>
                           <div className="flex justify-between"><span>- อสังหาฯ/รัฐ</span><span>{formatTHB(Math.min(mortgageInterest, 100000) + Math.min(easyReceipt, 50000))}</span></div>
                           <div className="flex justify-between"><span>- บริจาค</span><span>{formatTHB(Math.min(donation + donationEdu*2, (result.totalIncome - result.expenses - (result.totalDeductions - Math.min(donation + donationEdu*2, (result.totalIncome - result.expenses) * 0.1))) * 0.1))}</span></div>
                        </div>

                        <div className="border-t border-slate-200 my-2"></div>
                        <div className="flex justify-between items-center py-2 bg-slate-50 px-3 rounded-lg print:bg-transparent print:px-0">
                           <span className="font-semibold text-[#0F172A]">เงินได้สุทธิเพื่อคำนวณภาษี</span>
                           <span className="font-bold text-[#0F172A]">{formatTHB(result.netTaxableIncome)}</span>
                        </div>
                     </div>
                  </div>
                </div>

                {/* Tax Bracket Table */}
                <div className="mt-6 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden print:border print:border-slate-300 print:break-inside-avoid">
                    <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 font-semibold text-[#0F172A] flex justify-between items-center">
                        <span>ขั้นบันไดภาษี</span>
                        <span className="text-xs font-normal text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">แบบก้าวหน้า</span>
                    </div>
                    <div className="divide-y divide-slate-100">
                        {result.taxBrackets.map((b, i) => {
                             const isActive = b.amount > 0;
                             return (
                                <div key={i} className={`flex justify-between px-6 py-3 text-sm ${isActive ? 'bg-blue-50/30 print:bg-transparent' : 'opacity-60 grayscale'}`}>
                                    <div className="flex flex-col w-1/3">
                                        <span className="text-xs text-slate-400 font-light mb-0.5">เงินได้สุทธิ</span>
                                        <span className={`text-slate-700 ${isActive ? 'font-medium' : ''}`}>{b.label}</span>
                                    </div>
                                    <div className="flex flex-col w-1/4 items-center justify-center">
                                        <span className="text-xs text-slate-400 font-light mb-0.5">อัตรา</span>
                                        <span className={`px-2 py-0.5 rounded text-xs ${isActive ? 'bg-[#0F172A] text-white print:text-black print:border print:border-black' : 'bg-slate-100 text-slate-400'}`}>
                                            {Math.round(b.rate * 100)}%
                                        </span>
                                    </div>
                                    <div className="flex flex-col w-1/3 text-right justify-center">
                                         <span className="text-xs text-slate-400 font-light mb-0.5">ภาษี</span>
                                         <span className={`text-slate-800 ${isActive ? 'font-bold' : ''}`}>{formatTHB(b.tax)}</span>
                                    </div>
                                </div>
                            );
                        })}
                         {result.taxPayable === 0 && (
                            <div className="p-8 text-center text-slate-400 text-sm">
                                <div className="inline-block p-3 bg-slate-50 rounded-full mb-2">
                                    <Coins className="w-6 h-6 text-slate-300" />
                                </div>
                                <p>รายได้สุทธิไม่ถึงเกณฑ์เสียภาษี</p>
                            </div>
                         )}
                    </div>
                </div>
                
                <div className="hidden print:block mt-8 text-center text-xs text-slate-400">
                    <p>เอกสารนี้สร้างจากการคำนวณเบื้องต้นเพื่อวางแผนภาษีเท่านั้น</p>
                    <p>กรุณาตรวจสอบความถูกต้องกับกรมสรรพากรอีกครั้งก่อนยื่นแบบแสดงรายการ</p>
                </div>

             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;