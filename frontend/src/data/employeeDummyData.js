// Employee Call Metrics
export const employeeMetrics = [
  { id: 1, title: 'Calls Made', value: '1,248', change: 14.5, color: 'primary' },
  { id: 2, title: 'Total Minutes', value: '8,452', change: 8.2, color: 'accent' },
  { id: 3, title: 'Avg Handling Time', value: '6m 45s', change: -3.4, color: 'success' },
  { id: 4, title: 'Transcripts Processed', value: '1,190', change: 18.1, color: 'warning' },
];

export const fourSquareData = {
  sentiment: { 
    label: 'Sentiment', color: 'var(--color-success)', 
    stats: [{name: 'Positive', val: '70%'}, {name: 'Neutral', val: '20%'}, {name: 'Negative', val: '10%'}] 
  },
  intention: { 
    label: 'Intention', color: 'var(--color-primary)', 
    stats: [{name: 'Purchase', val: '50%'}, {name: 'Support', val: '30%'}, {name: 'Other', val: '20%'}] 
  },
  topic: { 
    label: 'Topic', color: 'var(--color-accent)', 
    stats: [{name: 'Support', val: '60%'}, {name: 'Billing', val: '25%'}, {name: 'Other', val: '15%'}] 
  },
  priority: { 
    label: 'Priority', color: 'var(--color-danger)', 
    stats: [{name: 'High', val: '15%'}, {name: 'Medium', val: '45%'}, {name: 'Low', val: '40%'}] 
  },
};

export const sttTranscripts = [
  { id: 1, text: "Hello, I'd like to upgrade my current enterprise plan.", speaker: "Client", time: "10:42 AM" },
  { id: 2, text: "Absolutely, I can help you with that. What features are you looking to add?", speaker: "Agent", time: "10:42 AM" },
  { id: 3, text: "Mainly the advanced analytics and the API access for our developers.", speaker: "Client", time: "10:43 AM" },
  { id: 4, text: "Great. Our Pro plan includes all of those. It will be an additional $50/month.", speaker: "Agent", time: "10:43 AM" },
];

// Call trend chart data (weekly)
export const callTrends = [
  { time: '8AM', calls: 40, dropped: 2 },
  { time: '10AM', calls: 95, dropped: 5 },
  { time: '12PM', calls: 130, dropped: 10 },
  { time: '2PM', calls: 160, dropped: 14 },
  { time: '4PM', calls: 110, dropped: 8 },
  { time: '6PM', calls: 70, dropped: 3 },
  { time: '8PM', calls: 30, dropped: 1 },
];

// Sentiment pie data
export const sentimentDistribution = [
  { name: 'Positive', value: 70, color: '#10b981' },
  { name: 'Neutral',  value: 20, color: '#6366f1' },
  { name: 'Negative', value: 10, color: '#ef4444' },
];

// Topics bar chart data
export const topicsBreakdown = [
  { topic: 'Support', value: 120 },
  { topic: 'Billing', value: 85 },
  { topic: 'Sales', value: 60 },
  { topic: 'Technical', value: 45 },
  { topic: 'Other', value: 20 },
];

// Table Call data
export const recentCallsData = [
  { id: 'CAL-001', agent: 'Alice Martin', duration: '5m 12s', outcome: 'Resolved', notes: 'Client upgraded to Pro plan smoothly.' },
  { id: 'CAL-002', agent: 'James Whitfield', duration: '12m 40s',  outcome: 'Pending', notes: 'Waiting on technical team response for setup.' },
  { id: 'CAL-003', agent: 'Sara Okafor', duration: '3m 05s', outcome: 'Resolved', notes: 'Simple billing address update.' },
  { id: 'CAL-004', agent: 'Leo Zhang', duration: '24m 10s', outcome: 'Dropped', notes: 'Call dropped due to customer signal, sent callback email.' },
  { id: 'CAL-005', agent: 'Mia Santos', duration: '4m 30s', outcome: 'Resolved', notes: 'Password reset link sent successfully.' },
  { id: 'CAL-006', agent: 'Noah Patel', duration: '8m 15s', outcome: 'Pending', notes: 'Quote provided, waiting on manager approval.' },
];

export const teamRoster = [
  { id: 1, name: 'Aziz',          role: 'Employee',      avatar: 'AZ', status: 'active',   tasks: 24, completed: 21 },
  { id: 2, name: 'Alice Martin',  role: 'Agent Tier 2',  avatar: 'AM', status: 'active',   tasks: 45, completed: 40 },
  { id: 3, name: 'Noah Patel',    role: 'Sales Rep',     avatar: 'NP', status: 'offline',  tasks: 12, completed: 12 },
  { id: 4, name: 'Sara Okafor',   role: 'Support Lead',  avatar: 'SO', status: 'active',   tasks: 60, completed: 58 },
  { id: 5, name: 'Leo Zhang',     role: 'Technical',     avatar: 'LZ', status: 'inactive', tasks: 18, completed: 10 },
];

// Top channels activity data
export const topChannels = [
  { id: 1, name: 'Google Ads',   sessions: 12450, bounce: '31%', conversions: 842,  revenue: '$18,200', trend: 14.2 },
  { id: 2, name: 'Facebook Ads', sessions: 8320,  bounce: '44%', conversions: 520,  revenue: '$10,800', trend: -3.1 },
  { id: 3, name: 'Instagram',    sessions: 6780,  bounce: '38%', conversions: 390,  revenue: '$7,450',  trend: 22.5 },
  { id: 4, name: 'Email',        sessions: 5430,  bounce: '22%', conversions: 612,  revenue: '$11,030', trend: 6.8 },
  { id: 5, name: 'Organic SEO',  sessions: 9870,  bounce: '29%', conversions: 730,  revenue: '$14,900', trend: 18.3 },
  { id: 6, name: 'Referral',     sessions: 3210,  bounce: '51%', conversions: 185,  revenue: '$3,620',  trend: -8.4 },
];

// Revenue data for charts
export const revenueData = [
  { month: 'Jan', revenue: 4200, profit: 1800, expenses: 2400 },
  { month: 'Feb', revenue: 4800, profit: 2100, expenses: 2700 },
  { month: 'Mar', revenue: 5600, profit: 2600, expenses: 3000 },
  { month: 'Apr', revenue: 5200, profit: 2300, expenses: 2900 },
  { month: 'May', revenue: 6400, profit: 3100, expenses: 3300 },
  { month: 'Jun', revenue: 7200, profit: 3600, expenses: 3600 },
  { month: 'Jul', revenue: 6800, profit: 3200, expenses: 3600 },
  { month: 'Aug', revenue: 7600, profit: 3800, expenses: 3800 },
  { month: 'Sep', revenue: 8400, profit: 4200, expenses: 4200 },
  { month: 'Oct', revenue: 8000, profit: 3900, expenses: 4100 },
  { month: 'Nov', revenue: 9200, profit: 4600, expenses: 4600 },
  { month: 'Dec', revenue: 10000, profit: 5200, expenses: 4800 },
];

// Weekly activity
export const weeklyActivity = [
  { day: 'Mon', sessions: 1200, conversions: 90 },
  { day: 'Tue', sessions: 1400, conversions: 110 },
  { day: 'Wed', sessions: 1600, conversions: 130 },
  { day: 'Thu', sessions: 1500, conversions: 120 },
  { day: 'Fri', sessions: 1800, conversions: 150 },
  { day: 'Sat', sessions: 800, conversions: 60 },
  { day: 'Sun', sessions: 600, conversions: 40 },
];

// Team members
export const teamMembers = [
  { id: 1, name: 'Alice Martin',   role: 'Product Manager',  status: 'active',   avatar: 'AM', tasks: 14, completed: 11 },
  { id: 2, name: 'James Whitfield',role: 'Lead Developer',   status: 'active',   avatar: 'JW', tasks: 21, completed: 18 },
  { id: 3, name: 'Sara Okafor',    role: 'UI/UX Designer',   status: 'inactive', avatar: 'SO', tasks: 9,  completed: 9 },
  { id: 4, name: 'Leo Zhang',      role: 'Data Analyst',     status: 'active',   avatar: 'LZ', tasks: 16, completed: 10 },
  { id: 5, name: 'Mia Santos',     role: 'DevOps Engineer',  status: 'active',   avatar: 'MS', tasks: 12, completed: 12 },
  { id: 6, name: 'Noah Patel',     role: 'Backend Developer',status: 'offline',  avatar: 'NP', tasks: 18, completed: 7  },
];
