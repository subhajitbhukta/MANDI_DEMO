// Realistic onion commission trading data for M/s Mahalakshmi Company

export const suppliers = [
  { id: 'SUP001', name: 'Ramesh Patil', place: 'Nasik', mobile: '9823456789', altMobile: '9823456780', address: 'Grape Market, Nasik Road, Nasik', commissionPct: 5, preferredGrade: 'A', remarks: 'Regular supplier, A Grade specialist', active: true },
  { id: 'SUP002', name: 'Suresh Deshmukh', place: 'Nasik', mobile: '9890123456', altMobile: '', address: 'Panchvati, Nasik', commissionPct: 5, preferredGrade: 'P', remarks: 'P Grade bulk supplier', active: true },
  { id: 'SUP003', name: 'Anil Shinde', place: 'Ahmednagar', mobile: '9887654321', altMobile: '9887654322', address: 'MIDC Area, Ahmednagar', commissionPct: 6, preferredGrade: 'I', remarks: 'Medium grade supplier', active: true },
  { id: 'SUP004', name: 'Datta Jadhav', place: 'Pune', mobile: '9876543210', altMobile: '', address: 'Market Yard, Pune', commissionPct: 4, preferredGrade: 'A', remarks: 'Premium quality onions', active: true },
  { id: 'SUP005', name: 'Kishor More', place: 'Satara', mobile: '9865432109', altMobile: '9865432108', address: 'Krushi Bazaar, Satara', commissionPct: 5, preferredGrade: 'M', remarks: 'Mixed grade supplier', active: false },
  { id: 'SUP006', name: 'Balasaheb Khade', place: 'Nasik', mobile: '9854321098', altMobile: '', address: 'Lasalgaon, Nasik', commissionPct: 5, preferredGrade: 'A', remarks: 'Top quality Nasik onions', active: true },
]

export const buyers = [
  { id: 'BUY001', name: 'Rajesh Traders', shopName: 'Rajesh Onion Depot', mobile: '9812345678', address: 'APMC Market, Vashi', marketArea: 'Vashi APMC', creditLimit: 500000, remarks: 'Regular bulk buyer' },
  { id: 'BUY002', name: 'Sai Krishi', shopName: 'Sai Krushi Bhandar', mobile: '9823456789', address: 'Main Road, Kolhapur', marketArea: 'Kolhapur Mandi', creditLimit: 300000, remarks: 'Weekly buyer' },
  { id: 'BUY003', name: 'Shree Ganesh Trading', shopName: 'Ganesh Onion House', mobile: '9834567890', address: 'Crawford Market, Mumbai', marketArea: 'Mumbai Market', creditLimit: 750000, remarks: 'Biggest buyer' },
  { id: 'BUY004', name: 'Krishna Enterprises', shopName: 'Krishna Veg Market', mobile: '9845678901', address: 'APMC, Navi Mumbai', marketArea: 'Navi Mumbai', creditLimit: 200000, remarks: 'Retail chain supplier' },
  { id: 'BUY005', name: 'Malhar Traders', shopName: 'Malhar Commission Agency', mobile: '9856789012', address: 'Market Yard, Pune', marketArea: 'Pune Market', creditLimit: 400000, remarks: 'Steady buyer' },
]

export const grades = [
  { id: 'G1', name: 'A', hindiName: 'ए', description: 'Premium Grade - Big size, no damage', active: true },
  { id: 'G2', name: 'P', hindiName: 'पी', description: 'Medium Grade - Average size', active: true },
  { id: 'G3', name: 'I', hindiName: 'आई', description: 'Small Grade - Below average', active: true },
  { id: 'G4', name: 'M', hindiName: 'एम', description: 'Mixed Grade - All sizes mixed', active: true },
  { id: 'G5', name: 'SADA', hindiName: 'सादा', description: 'Plain/Ungraded - No sorting', active: true },
  { id: 'G6', name: 'LA', hindiName: 'ला', description: 'Local A Grade - Regional premium', active: true },
  { id: 'G7', name: 'Damage', hindiName: 'खराब', description: 'Damaged/Reject onions', active: true },
]

export const expenseTypes = [
  { id: 'EXP1', name: 'Loading', hindiName: 'लोडिंग लॉरी', category: 'Handling', defaultAmount: 0 },
  { id: 'EXP2', name: 'Unloading', hindiName: 'अनलोडिंग कॉली', category: 'Handling', defaultAmount: 0 },
  { id: 'EXP3', name: 'Transport', hindiName: 'ट्रक फ्रेट', category: 'Logistics', defaultAmount: 0 },
  { id: 'EXP4', name: 'Hamali', hindiName: 'हमाली', category: 'Wages', defaultAmount: 0 },
  { id: 'EXP5', name: 'Damage', hindiName: 'खराब', category: 'Loss', defaultAmount: 0 },
  { id: 'EXP6', name: 'Packing', hindiName: 'पैकेट चार्ज', category: 'Packaging', defaultAmount: 0 },
  { id: 'EXP7', name: 'Wages', hindiName: 'मजदूरी', category: 'Wages', defaultAmount: 0 },
  { id: 'EXP8', name: 'Sutti Charge', hindiName: 'सुत्ती चार्ज', category: 'Handling', defaultAmount: 0 },
  { id: 'EXP9', name: 'Clerk Charge', hindiName: 'क्लर्क चार्ज', category: 'Administrative', defaultAmount: 0 },
  { id: 'EXP10', name: 'Clearing Charge', hindiName: 'क्लियरिंग चार्ज', category: 'Administrative', defaultAmount: 0 },
  { id: 'EXP11', name: 'Demurrage', hindiName: 'डिम्मरेज', category: 'Logistics', defaultAmount: 0 },
  { id: 'EXP12', name: 'Under Charged', hindiName: 'अंडर चार्ज्ड', category: 'Logistics', defaultAmount: 0 },
  { id: 'EXP13', name: 'Station Commission', hindiName: 'स्टेशन कमी', category: 'Administrative', defaultAmount: 0 },
  { id: 'EXP14', name: 'Charity', hindiName: 'चैरिटी', category: 'General', defaultAmount: 0 },
  { id: 'EXP15', name: 'Railway Freight', hindiName: 'रेल्वे फ्रेट', category: 'Logistics', defaultAmount: 0 },
  { id: 'EXP16', name: 'General Expense', hindiName: 'सामान्य खर्च', category: 'General', defaultAmount: 0 },
  { id: 'EXP17', name: 'Other Expense', hindiName: 'अन्य खर्च', category: 'Other', defaultAmount: 0 },
]

export const vehicles = [
  { id: 'VH001', number: 'MH-15-AB-1234', driverName: 'Santosh Kumar', driverMobile: '9876543210', transportName: 'Patil Transport' },
  { id: 'VH002', number: 'MH-20-CD-5678', driverName: 'Mangesh Yadav', driverMobile: '9876543211', transportName: 'Deshmukh Carriers' },
  { id: 'VH003', number: 'MH-12-EF-9012', driverName: 'Raju Pawar', driverMobile: '9876543212', transportName: 'Maharashtra Logistics' },
  { id: 'VH004', number: 'MH-09-GH-3456', driverName: 'Vikram Singh', driverMobile: '9876543213', transportName: 'Singh Roadways' },
]

export const godowns = [
  { id: 'GD1', name: 'Main Godown A', location: 'APMC Yard, Block 3', capacity: 50000, currentStock: 35000, status: 'Active' },
  { id: 'GD2', name: 'Godown B', location: 'APMC Yard, Block 7', capacity: 30000, currentStock: 22000, status: 'Active' },
  { id: 'GD3', name: 'Cold Storage C', location: 'Market Extension', capacity: 20000, currentStock: 8000, status: 'Active' },
  { id: 'GD4', name: 'Open Yard D', location: 'APMC Gate 2', capacity: 10000, currentStock: 5500, status: 'Active' },
]

export const consignments = [
  {
    id: 'CON-2026-001', date: '2026-05-10', supplierId: 'SUP001', supplierName: 'Ramesh Patil', place: 'Nasik',
    lorryNo: 'MH-15-AB-1234', driverName: 'Santosh Kumar', arrivalDate: '2026-05-10', arrivalTime: '06:30',
    godown: 'Main Godown A', brokerRef: 'BR-101', remarks: 'Fresh Nasik A Grade arrival',
    grades: [
      { grade: 'A', packets: 250, sourceWeight: 12500, receivedWeight: 12300, weightDiff: 200, targetRate: 18, expectedValue: 221400 },
      { grade: 'P', packets: 100, sourceWeight: 4500, receivedWeight: 4400, weightDiff: 100, targetRate: 14, expectedValue: 61600 },
    ],
    totalPackets: 350, totalSourceWeight: 17000, totalReceivedWeight: 16700, totalWeightLoss: 300,
    expectedValue: 283000, estimatedCommission: 14150, status: 'Partially Sold'
  },
  {
    id: 'CON-2026-002', date: '2026-05-09', supplierId: 'SUP002', supplierName: 'Suresh Deshmukh', place: 'Nasik',
    lorryNo: 'MH-20-CD-5678', driverName: 'Mangesh Yadav', arrivalDate: '2026-05-09', arrivalTime: '08:15',
    godown: 'Godown B', brokerRef: 'BR-102', remarks: 'P Grade bulk consignment',
    grades: [
      { grade: 'P', packets: 400, sourceWeight: 18000, receivedWeight: 17600, weightDiff: 400, targetRate: 13, expectedValue: 228800 },
    ],
    totalPackets: 400, totalSourceWeight: 18000, totalReceivedWeight: 17600, totalWeightLoss: 400,
    expectedValue: 228800, estimatedCommission: 11440, status: 'In Stock'
  },
  {
    id: 'CON-2026-003', date: '2026-05-08', supplierId: 'SUP003', supplierName: 'Anil Shinde', place: 'Ahmednagar',
    lorryNo: 'MH-12-EF-9012', driverName: 'Raju Pawar', arrivalDate: '2026-05-08', arrivalTime: '05:45',
    godown: 'Main Godown A', brokerRef: '', remarks: 'I Grade mixed lot',
    grades: [
      { grade: 'I', packets: 300, sourceWeight: 12000, receivedWeight: 11700, weightDiff: 300, targetRate: 10, expectedValue: 117000 },
      { grade: 'M', packets: 150, sourceWeight: 6000, receivedWeight: 5800, weightDiff: 200, targetRate: 8, expectedValue: 46400 },
    ],
    totalPackets: 450, totalSourceWeight: 18000, totalReceivedWeight: 17500, totalWeightLoss: 500,
    expectedValue: 163400, estimatedCommission: 9804, status: 'Fully Sold'
  },
  {
    id: 'CON-2026-004', date: '2026-05-07', supplierId: 'SUP006', supplierName: 'Balasaheb Khade', place: 'Nasik',
    lorryNo: 'MH-09-GH-3456', driverName: 'Vikram Singh', arrivalDate: '2026-05-07', arrivalTime: '07:00',
    godown: 'Cold Storage C', brokerRef: 'BR-105', remarks: 'Premium Nasik lot',
    grades: [
      { grade: 'A', packets: 500, sourceWeight: 25000, receivedWeight: 24600, weightDiff: 400, targetRate: 20, expectedValue: 492000 },
    ],
    totalPackets: 500, totalSourceWeight: 25000, totalReceivedWeight: 24600, totalWeightLoss: 400,
    expectedValue: 492000, estimatedCommission: 24600, status: 'In Stock'
  },
  {
    id: 'CON-2026-005', date: '2026-05-06', supplierId: 'SUP004', supplierName: 'Datta Jadhav', place: 'Pune',
    lorryNo: 'MH-15-AB-1234', driverName: 'Santosh Kumar', arrivalDate: '2026-05-06', arrivalTime: '09:30',
    godown: 'Open Yard D', brokerRef: '', remarks: 'Local Pune onion',
    grades: [
      { grade: 'A', packets: 200, sourceWeight: 10000, receivedWeight: 9850, weightDiff: 150, targetRate: 16, expectedValue: 157600 },
      { grade: 'P', packets: 180, sourceWeight: 8100, receivedWeight: 7900, weightDiff: 200, targetRate: 12, expectedValue: 94800 },
    ],
    totalPackets: 380, totalSourceWeight: 18100, totalReceivedWeight: 17750, totalWeightLoss: 350,
    expectedValue: 252400, estimatedCommission: 12620, status: 'Fully Sold'
  },
]

export const challans = [
  {
    id: 'CHL-2026-001', date: '2026-05-10', buyerId: 'BUY003', buyerName: 'Shree Ganesh Trading',
    vehicleNo: 'MH-12-EF-9012', deliveryLocation: 'Crawford Market, Mumbai',
    items: [
      { grade: 'A', packets: 100, weight: 4900, rate: 19.5, amount: 95550 },
    ],
    totalPackets: 100, totalWeight: 4900, totalAmount: 95550,
    consignmentId: 'CON-2026-001', remarks: 'Urgent delivery', status: 'Delivered'
  },
  {
    id: 'CHL-2026-002', date: '2026-05-10', buyerId: 'BUY001', buyerName: 'Rajesh Traders',
    vehicleNo: 'MH-15-AB-1234', deliveryLocation: 'APMC Market, Vashi',
    items: [
      { grade: 'P', packets: 80, weight: 3520, rate: 14.5, amount: 51040 },
    ],
    totalPackets: 80, totalWeight: 3520, totalAmount: 51040,
    consignmentId: 'CON-2026-001', remarks: '', status: 'Pending'
  },
  {
    id: 'CHL-2026-003', date: '2026-05-09', buyerId: 'BUY005', buyerName: 'Malhar Traders',
    vehicleNo: 'MH-20-CD-5678', deliveryLocation: 'Market Yard, Pune',
    items: [
      { grade: 'P', packets: 120, weight: 5280, rate: 13.75, amount: 72600 },
    ],
    totalPackets: 120, totalWeight: 5280, totalAmount: 72600,
    consignmentId: 'CON-2026-002', remarks: 'P Grade bulk sale', status: 'Delivered'
  },
  {
    id: 'CHL-2026-004', date: '2026-05-08', buyerId: 'BUY002', buyerName: 'Sai Krishi',
    vehicleNo: 'MH-09-GH-3456', deliveryLocation: 'Main Road, Kolhapur',
    items: [
      { grade: 'I', packets: 150, weight: 5850, rate: 11, amount: 64350 },
      { grade: 'M', packets: 80, weight: 3100, rate: 9, amount: 27900 },
    ],
    totalPackets: 230, totalWeight: 8950, totalAmount: 92250,
    consignmentId: 'CON-2026-003', remarks: 'Mixed grade sale', status: 'Delivered'
  },
  {
    id: 'CHL-2026-005', date: '2026-05-08', buyerId: 'BUY004', buyerName: 'Krishna Enterprises',
    vehicleNo: 'MH-15-AB-1234', deliveryLocation: 'APMC, Navi Mumbai',
    items: [
      { grade: 'I', packets: 100, weight: 3900, rate: 10.5, amount: 40950 },
    ],
    totalPackets: 100, totalWeight: 3900, totalAmount: 40950,
    consignmentId: 'CON-2026-003', remarks: '', status: 'Delivered'
  },
]

export const expenses = [
  { id: 'EXP-001', date: '2026-05-10', consignmentId: 'CON-2026-001', expenseType: 'Unloading', amount: 3500, paidTo: 'Hamal Group A', notes: 'Full lorry unloading', attachment: true },
  { id: 'EXP-002', date: '2026-05-10', consignmentId: 'CON-2026-001', expenseType: 'Transport', amount: 12000, paidTo: 'Patil Transport', notes: 'Nasik to APMC', attachment: true },
  { id: 'EXP-003', date: '2026-05-10', consignmentId: 'CON-2026-001', expenseType: 'Hamali', amount: 2800, paidTo: 'Hamali Workers', notes: 'Inside godown handling', attachment: false },
  { id: 'EXP-004', date: '2026-05-09', consignmentId: 'CON-2026-002', expenseType: 'Unloading', amount: 4000, paidTo: 'Hamal Group B', notes: '400 packets unloading', attachment: true },
  { id: 'EXP-005', date: '2026-05-09', consignmentId: 'CON-2026-002', expenseType: 'Transport', amount: 15000, paidTo: 'Deshmukh Carriers', notes: 'Nasik to APMC', attachment: true },
  { id: 'EXP-006', date: '2026-05-09', consignmentId: 'CON-2026-002', expenseType: 'Packing', amount: 2000, paidTo: 'Packing Material Shop', notes: 'New packing bags', attachment: false },
  { id: 'EXP-007', date: '2026-05-08', consignmentId: 'CON-2026-003', expenseType: 'Loading', amount: 2200, paidTo: 'Hamal Group A', notes: 'Mixed grade loading', attachment: false },
  { id: 'EXP-008', date: '2026-05-08', consignmentId: 'CON-2026-003', expenseType: 'Damage', amount: 5000, paidTo: 'Insurance Claim', notes: 'Transit damage adjustment', attachment: true },
  { id: 'EXP-009', date: '2026-05-07', consignmentId: 'CON-2026-004', expenseType: 'Transport', amount: 18000, paidTo: 'Singh Roadways', notes: 'Long distance transport', attachment: true },
  { id: 'EXP-010', date: '2026-05-07', consignmentId: 'CON-2026-004', expenseType: 'General Expense', amount: 1500, paidTo: 'Godown Rent', notes: 'Cold storage charges', attachment: false },
]

export const stockData = [
  { grade: 'A', openingStock: 5000, received: 37500, sold: 24900, damaged: 200, closingStock: 17400 },
  { grade: 'P', openingStock: 3000, received: 22500, sold: 16800, damaged: 150, closingStock: 8550 },
  { grade: 'I', openingStock: 2000, received: 12000, sold: 9750, damaged: 100, closingStock: 4150 },
  { grade: 'M', openingStock: 1000, received: 6000, sold: 3100, damaged: 80, closingStock: 3820 },
  { grade: 'LA', openingStock: 0, received: 2500, sold: 1200, damaged: 50, closingStock: 1250 },
]

export const dashboardStats = {
  todayConsignments: 2,
  todaySales: 146590,
  pendingChallans: 3,
  currentStock: 35170,
  commissionEarned: 52514,
  expensesToday: 18300,
  lorryInward: 2,
  lowStockAlerts: 2,
}

export const topSuppliers = [
  { name: 'Balasaheb Khade', amount: 492000, consignments: 1 },
  { name: 'Suresh Deshmukh', amount: 228800, consignments: 1 },
  { name: 'Datta Jadhav', amount: 252400, consignments: 1 },
  { name: 'Ramesh Patil', amount: 283000, consignments: 1 },
  { name: 'Anil Shinde', amount: 163400, consignments: 1 },
]

export const topBuyers = [
  { name: 'Shree Ganesh Trading', amount: 95550, challans: 1 },
  { name: 'Malhar Traders', amount: 72600, challans: 1 },
  { name: 'Sai Krishi', amount: 92250, challans: 1 },
  { name: 'Rajesh Traders', amount: 51040, challans: 1 },
  { name: 'Krishna Enterprises', amount: 40950, challans: 1 },
]

export const notifications = [
  { id: 1, type: 'warning', title: 'Low Stock Alert', message: 'M Grade stock below 4000 kg in Godown B', time: '10 min ago', read: false },
  { id: 2, type: 'info', title: 'New Consignment', message: 'CON-2026-005 from Datta Jadhav arrived at Open Yard D', time: '25 min ago', read: false },
  { id: 3, type: 'alert', title: 'Unsold Stock', message: 'CON-2026-004 has 24600 kg unsold for 4 days', time: '1 hr ago', read: false },
  { id: 4, type: 'warning', title: 'Outstanding Balance', message: 'Sai Krishi has outstanding of Rs 92,250 overdue 7 days', time: '2 hrs ago', read: false },
  { id: 5, type: 'info', title: 'Challan Pending', message: 'CHL-2026-002 pending delivery for Rajesh Traders', time: '3 hrs ago', read: true },
  { id: 6, type: 'alert', title: 'Excess Expenses', message: 'Transport cost for CON-2026-004 exceeds 7% of sale value', time: '4 hrs ago', read: true },
  { id: 7, type: 'warning', title: 'Damaged Stock', message: '200 kg damage reported in CON-2026-001 A Grade', time: '5 hrs ago', read: true },
]

export const monthlyCommissionData = [
  { month: 'Jan', commission: 45000 },
  { month: 'Feb', commission: 52000 },
  { month: 'Mar', commission: 38000 },
  { month: 'Apr', commission: 61000 },
  { month: 'May', commission: 52514 },
]

export const dailySalesData = [
  { day: 'Mon', sales: 85000 },
  { day: 'Tue', sales: 124000 },
  { day: 'Wed', sales: 95000 },
  { day: 'Thu', sales: 146590 },
  { day: 'Fri', sales: 110000 },
  { day: 'Sat', sales: 132000 },
]

export const expenseTrendData = [
  { month: 'Jan', expenses: 32000 },
  { month: 'Feb', expenses: 28000 },
  { month: 'Mar', expenses: 35000 },
  { month: 'Apr', expenses: 41000 },
  { month: 'May', expenses: 18300 },
]

export const supplierWiseBusiness = [
  { name: 'Ramesh Patil', value: 283000 },
  { name: 'Suresh Deshmukh', value: 228800 },
  { name: 'Anil Shinde', value: 163400 },
  { name: 'Datta Jadhav', value: 252400 },
  { name: 'Balasaheb Khade', value: 492000 },
]

// ═══════════════════════════════════════════════════════════════
// FINANCE PARTY MANAGEMENT — Godi-style Finance/Deposit System
// ═══════════════════════════════════════════════════════════════

export const financeParties = [
  { id: 'FP001', name: 'Shankar Agarwal', mobile: '9876543201', address: 'Main Bazaar, Nasik Road', referencePerson: 'Ramesh Patil', startDate: '2025-11-15', roiPct: 2, vaddiType: 'Monthly', remarks: 'Long-time godi party, monthly vaddi', active: true },
  { id: 'FP002', name: 'Laxmi Traders', mobile: '9876543202', address: 'APMC Market Yard, Vashi', referencePerson: 'Shree Ganesh Trading', startDate: '2025-12-01', roiPct: 1.75, vaddiType: 'Monthly', remarks: 'Monthly vaddi, reliable party', active: true },
  { id: 'FP003', name: 'Ganpatrao Deshmukh', mobile: '9876543203', address: 'Lasalgaon, Nasik', referencePerson: 'Suresh Deshmukh', startDate: '2026-01-10', roiPct: 2.5, vaddiType: 'Quarterly', remarks: 'Quarterly vaddi, large amount', active: true },
  { id: 'FP004', name: 'Meena Devi Sharma', mobile: '9876543204', address: 'Crawford Market, Mumbai', referencePerson: 'Kishor More', startDate: '2026-02-20', roiPct: 2, vaddiType: 'Monthly', remarks: 'Monthly vaddi, small deposits', active: true },
  { id: 'FP005', name: 'Babu Seth', mobile: '9876543205', address: 'Market Yard, Pune', referencePerson: 'Datta Jadhav', startDate: '2026-03-05', roiPct: 3, vaddiType: 'Custom', remarks: 'Custom vaddi arrangement, high ROI', active: true },
  { id: 'FP006', name: 'Radheshyam Gupta', mobile: '9876543206', address: 'Krushi Bazaar, Satara', referencePerson: 'Anil Shinde', startDate: '2025-09-01', roiPct: 1.5, vaddiType: 'Monthly', remarks: 'Settled party, closed account', active: false },
]

export const financeAmountEntries = [
  { id: 'FAE001', entryDate: '2025-11-15', partyId: 'FP001', partyName: 'Shankar Agarwal', amountGiven: 500000, roiPct: 2, vaddiStartDate: '2025-12-01', vaddiType: 'Monthly', paymentMode: 'Bank', referenceNumber: 'NEFT-112025-01', remarks: 'Initial godi amount' },
  { id: 'FAE002', entryDate: '2026-01-05', partyId: 'FP001', partyName: 'Shankar Agarwal', amountGiven: 200000, roiPct: 2, vaddiStartDate: '2026-02-01', vaddiType: 'Monthly', paymentMode: 'Cash', referenceNumber: '', remarks: 'Additional godi amount' },
  { id: 'FAE003', entryDate: '2025-12-01', partyId: 'FP002', partyName: 'Laxmi Traders', amountGiven: 300000, roiPct: 1.75, vaddiStartDate: '2026-01-01', vaddiType: 'Monthly', paymentMode: 'Bank', referenceNumber: 'RTGS-120125-01', remarks: 'Initial deposit' },
  { id: 'FAE004', entryDate: '2026-01-10', partyId: 'FP003', partyName: 'Ganpatrao Deshmukh', amountGiven: 800000, roiPct: 2.5, vaddiStartDate: '2026-04-01', vaddiType: 'Quarterly', paymentMode: 'Bank', referenceNumber: 'NEFT-011026-01', remarks: 'Large godi, quarterly vaddi' },
  { id: 'FAE005', entryDate: '2026-02-20', partyId: 'FP004', partyName: 'Meena Devi Sharma', amountGiven: 150000, roiPct: 2, vaddiStartDate: '2026-03-01', vaddiType: 'Monthly', paymentMode: 'UPI', referenceNumber: 'UPI-022026-MD', remarks: 'Small godi amount' },
  { id: 'FAE006', entryDate: '2026-03-05', partyId: 'FP005', partyName: 'Babu Seth', amountGiven: 1000000, roiPct: 3, vaddiStartDate: '2026-03-05', vaddiType: 'Custom', paymentMode: 'Bank', referenceNumber: 'NEFT-030526-BS', remarks: 'Big godi, custom arrangement' },
  { id: 'FAE007', entryDate: '2026-04-01', partyId: 'FP004', partyName: 'Meena Devi Sharma', amountGiven: 100000, roiPct: 2, vaddiStartDate: '2026-05-01', vaddiType: 'Monthly', paymentMode: 'Cash', referenceNumber: '', remarks: 'Additional deposit' },
  { id: 'FAE008', entryDate: '2025-09-01', partyId: 'FP006', partyName: 'Radheshyam Gupta', amountGiven: 250000, roiPct: 1.5, vaddiStartDate: '2025-10-01', vaddiType: 'Monthly', paymentMode: 'Bank', referenceNumber: 'NEFT-090125-RG', remarks: 'Old godi, now settled' },
]

export const financeVaddiWithdrawals = [
  { id: 'FVW001', withdrawalDate: '2026-01-01', partyId: 'FP001', partyName: 'Shankar Agarwal', vaddiAmount: 10000, paymentMode: 'Cash', remarks: 'December vaddi taken' },
  { id: 'FVW002', entryDate: '2026-02-01', partyId: 'FP001', partyName: 'Shankar Agarwal', vaddiAmount: 10000, paymentMode: 'Cash', remarks: 'January vaddi taken' },
  { id: 'FVW003', withdrawalDate: '2026-02-01', partyId: 'FP002', partyName: 'Laxmi Traders', vaddiAmount: 5250, paymentMode: 'Bank', remarks: 'January vaddi' },
  { id: 'FVW004', withdrawalDate: '2026-03-01', partyId: 'FP001', partyName: 'Shankar Agarwal', vaddiAmount: 14000, paymentMode: 'Cash', remarks: 'February vaddi (on 7L)' },
  { id: 'FVW005', withdrawalDate: '2026-04-01', partyId: 'FP002', partyName: 'Laxmi Traders', vaddiAmount: 5250, paymentMode: 'Cash', remarks: 'March vaddi' },
  { id: 'FVW006', withdrawalDate: '2026-04-01', partyId: 'FP004', partyName: 'Meena Devi Sharma', vaddiAmount: 3000, paymentMode: 'UPI', remarks: 'March vaddi' },
]

export const financeAmountWithdrawals = [
  { id: 'FAW001', withdrawalDate: '2026-03-15', partyId: 'FP001', partyName: 'Shankar Agarwal', withdrawalAmount: 200000, remainingBalance: 500000, paymentMode: 'Bank', notes: 'Partial withdrawal', isFullSettlement: false },
  { id: 'FAW002', withdrawalDate: '2026-04-10', partyId: 'FP002', partyName: 'Laxmi Traders', withdrawalAmount: 100000, remainingBalance: 200000, paymentMode: 'Bank', notes: 'Partial withdrawal for business', isFullSettlement: false },
  { id: 'FAW003', withdrawalDate: '2026-02-15', partyId: 'FP006', partyName: 'Radheshyam Gupta', withdrawalAmount: 250000, remainingBalance: 0, paymentMode: 'Bank', notes: 'Full settlement, account closed', isFullSettlement: true },
]

export const financeDashboardStats = {
  totalFinanceParties: 5,
  totalFinanceAmount: 3050000,
  pendingVaddi: 58750,
  vaddiPaidThisMonth: 22250,
  recentWithdrawals: 2,
  topFinanceParty: 'Babu Seth',
}

export const financeMonthlyTrend = [
  { month: 'Jan', financeAmount: 800000, vaddiPaid: 15250, withdrawals: 0 },
  { month: 'Feb', financeAmount: 1100000, vaddiPaid: 29250, withdrawals: 0 },
  { month: 'Mar', financeAmount: 2250000, vaddiPaid: 44250, withdrawals: 200000 },
  { month: 'Apr', financeAmount: 2750000, vaddiPaid: 55500, withdrawals: 100000 },
  { month: 'May', financeAmount: 3050000, vaddiPaid: 22250, withdrawals: 0 },
]

export const financeVaddiTrend = [
  { month: 'Jan', vaddiEarned: 19000, vaddiPaid: 15250 },
  { month: 'Feb', vaddiEarned: 31500, vaddiPaid: 29250 },
  { month: 'Mar', vaddiEarned: 52000, vaddiPaid: 44250 },
  { month: 'Apr', vaddiEarned: 65000, vaddiPaid: 55500 },
  { month: 'May', vaddiEarned: 71250, vaddiPaid: 22250 },
]

export const financeActiveBalanceTrend = [
  { month: 'Jan', balance: 800000 },
  { month: 'Feb', balance: 1100000 },
  { month: 'Mar', balance: 2050000 },
  { month: 'Apr', balance: 2750000 },
  { month: 'May', balance: 3050000 },
]

export const topFinanceParties = [
  { name: 'Babu Seth', amount: 1000000, vaddiPct: 3 },
  { name: 'Ganpatrao Deshmukh', amount: 800000, vaddiPct: 2.5 },
  { name: 'Shankar Agarwal', amount: 500000, vaddiPct: 2 },
  { name: 'Laxmi Traders', amount: 200000, vaddiPct: 1.75 },
  { name: 'Meena Devi Sharma', amount: 250000, vaddiPct: 2 },
]
