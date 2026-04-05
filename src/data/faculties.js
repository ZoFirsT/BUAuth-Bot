// ===================================================
// Bangkok University - Faculty & Department Data
// มหาวิทยาลัยกรุงเทพ - ข้อมูลคณะและสาขาวิชา
// ===================================================

export const FACULTIES = [
  {
    id: 'entrepreneurship',
    name: 'คณะการสร้างเจ้าของธุรกิจและการบริหารกิจการ',
    nameEN: 'School of Entrepreneurship & Management',
    color: 0xFF6B35,
    departments: [
      { id: 'ent_ownership', name: 'สาขาวิชาการเป็นเจ้าของธุรกิจ', degree: 'ป.ตรี' },
      { id: 'ent_startup', name: 'สาขาวิชาความเป็นผู้ประกอบการและธุรกิจเกิดใหม่', degree: 'ป.โท' },
    ],
  },
  {
    id: 'digital_media',
    name: 'คณะดิจิทัลมีเดียและศิลปะภาพยนตร์',
    nameEN: 'School of Digital Media & Cinematic Arts',
    color: 0x9B59B6,
    departments: [
      { id: 'dm_film', name: 'สาขาวิชาภาพยนตร์', degree: 'ป.ตรี' },
      { id: 'dm_digital', name: 'สาขาวิชาสื่อดิจิทัล', degree: 'ป.ตรี' },
      { id: 'dm_virtual', name: 'การผลิตเสมือนและการออกแบบประสบการณ์โลกเสมือนจริง', degree: 'ป.ตรี' },
    ],
  },
  {
    id: 'law',
    name: 'คณะนิติศาสตร์',
    nameEN: 'School of Law',
    color: 0x2C3E50,
    departments: [
      { id: 'law_bachelor', name: 'หลักสูตรนิติศาสตรบัณฑิต', degree: 'ป.ตรี' },
      { id: 'law_master', name: 'หลักสูตรนิติศาสตรมหาบัณฑิต', degree: 'ป.โท' },
    ],
  },
  {
    id: 'communication_arts',
    name: 'คณะนิเทศศาสตร์',
    nameEN: 'School of Communication Arts',
    color: 0xE74C3C,
    departments: [
      { id: 'ca_performing', name: 'สาขาวิชาศิลปะการแสดง', degree: 'ป.ตรี' },
      { id: 'ca_brand_creative', name: 'การสื่อสารและสื่อใหม่ (แบรนด์สร้างสรรค์)', degree: 'ป.ตรี' },
      { id: 'ca_digital_pr', name: 'การสื่อสารและสื่อใหม่ (ประชาสัมพันธ์ดิจิทัล)', degree: 'ป.ตรี' },
      { id: 'ca_digital_ad', name: 'การสื่อสารและสื่อใหม่ (โฆษณาดิจิทัล)', degree: 'ป.ตรี' },
      { id: 'ca_broadcast', name: 'วิทยุกระจายเสียง วิทยุโทรทัศน์ และสื่อสตรีมมิ่ง', degree: 'ป.ตรี' },
      { id: 'ca_event', name: 'การผลิตอีเว้นท์ และการจัดการนิทรรศการ', degree: 'ป.ตรี' },
      { id: 'ca_content', name: 'การผลิตเนื้อหาสร้างสรรค์และประสบการณ์ดิจิทัล', degree: 'ป.ตรี' },
      { id: 'ca_influencer', name: 'การสื่อสารและสื่อใหม่ (แบรนด์อินฟลูเอนเซอร์)', degree: 'ป.ตรี' },
      { id: 'ca_digital_comm', name: 'การสื่อสารและสื่อใหม่ (สื่อสารดิจิทัล)', degree: 'ป.ตรี' },
      { id: 'ca_global_influencer', name: 'การสร้างสรรค์และสร้างแบรนด์อินฟลูเอนเซอร์ระดับสากล', degree: 'ป.ตรี' },
      { id: 'ca_brand_master', name: 'การบริหารแบรนด์และการสื่อสารเชิงกลยุทธ์', degree: 'ป.โท' },
      { id: 'ca_data_marketing', name: 'การตลาดเชิงข้อมูลและการสื่อสาร', degree: 'ป.โท' },
      { id: 'ca_brand_phd', name: 'การบริหารแบรนด์และการสื่อสารเชิงกลยุทธ์', degree: 'ป.เอก' },
    ],
  },
  {
    id: 'business',
    name: 'คณะบริหารธุรกิจ',
    nameEN: 'School of Business Administration',
    color: 0x3498DB,
    departments: [
      { id: 'biz_marketing', name: 'สาขาวิชาการตลาด', degree: 'ป.ตรี' },
      { id: 'biz_finance', name: 'สาขาวิชาการเงิน', degree: 'ป.ตรี' },
      { id: 'biz_management', name: 'สาขาวิชาการจัดการ', degree: 'ป.ตรี' },
      { id: 'biz_intl', name: 'สาขาวิชาการจัดการธุรกิจระหว่างประเทศ', degree: 'ป.ตรี' },
      { id: 'biz_logistics', name: 'สาขาวิชาการจัดการโลจิสติกส์และโซ่อุปทาน', degree: 'ป.ตรี' },
      { id: 'biz_digital_mkt', name: 'สาขาวิชาการตลาดดิจิทัล', degree: 'ป.ตรี' },
      { id: 'biz_china', name: 'การจัดการธุรกิจระหว่างประเทศ (มุ่งเน้นธุรกิจจีน)', degree: 'ป.ตรี' },
      { id: 'biz_invest', name: 'สาขาวิชาการวางแผนการเงินและการลงทุน', degree: 'ป.ตรี' },
      { id: 'biz_digital_influencer', name: 'การตลาดดิจิทัล (เจ้าของธุรกิจดิจิทัล)', degree: 'ป.ตรี' },
      { id: 'biz_ecom_logistics', name: 'โลจิสติกส์ (ดิจิทัลคอมเมิร์ซโลจิสติกส์)', degree: 'ป.ตรี' },
      { id: 'biz_mba', name: 'สาขาบริหารธุรกิจ', degree: 'ป.โท' },
    ],
  },
  {
    id: 'accounting',
    name: 'คณะบัญชี',
    nameEN: 'School of Accounting',
    color: 0x27AE60,
    departments: [
      { id: 'acc_bachelor', name: 'หลักสูตรบัญชีบัณฑิต', degree: 'ป.ตรี' },
    ],
  },
  {
    id: 'humanities',
    name: 'คณะมนุษยศาสตร์และการจัดการการท่องเที่ยว',
    nameEN: 'School of Humanities & Tourism Management',
    color: 0x1ABC9C,
    departments: [
      { id: 'hum_english', name: 'สาขาวิชาภาษาอังกฤษ', degree: 'ป.ตรี' },
      { id: 'hum_hotel', name: 'สาขาวิชาการจัดการการโรงแรม', degree: 'ป.ตรี' },
      { id: 'hum_airline', name: 'สาขาวิชาการจัดการธุรกิจสายการบิน', degree: 'ป.ตรี' },
      { id: 'hum_tourism', name: 'สาขาวิชาการจัดการการท่องเที่ยวและเรือสำราญ', degree: 'ป.ตรี' },
      { id: 'hum_culinary', name: 'ศิลปะการประกอบอาหารและการจัดการธุรกิจร้านอาหาร', degree: 'ป.ตรี' },
    ],
  },
  {
    id: 'it',
    name: 'คณะเทคโนโลยีสารสนเทศและนวัตกรรม',
    nameEN: 'School of Information Technology & Innovation',
    color: 0x8E44AD,
    departments: [
      { id: 'it_cs', name: 'สาขาวิชาวิทยาการคอมพิวเตอร์', degree: 'ป.ตรี' },
      { id: 'it_info', name: 'สาขาวิชาเทคโนโลยีสารสนเทศ', degree: 'ป.ตรี' },
      { id: 'it_game', name: 'สาขาวิชาเกมและสื่อเชิงโต้ตอบ', degree: 'ป.ตรี' },
      { id: 'it_cyber', name: 'วิทยาการคอมพิวเตอร์ (วิทยาการข้อมูลและไซเบอร์)', degree: 'ป.ตรี' },
      { id: 'it_data_master', name: 'เทคโนโลยีสารสนเทศและวิทยาการข้อมูล', degree: 'ป.โท' },
    ],
  },
  {
    id: 'engineering',
    name: 'คณะวิศวกรรมศาสตร์',
    nameEN: 'School of Engineering',
    color: 0xD35400,
    departments: [
      { id: 'eng_computer', name: 'สาขาวิชาวิศวกรรมคอมพิวเตอร์และหุ่นยนต์', degree: 'ป.ตรี' },
      { id: 'eng_multimedia', name: 'สาขาวิชาวิศวกรรมมัลติมีเดียและเอ็นเตอร์เทนเมนต์', degree: 'ป.ตรี' },
      { id: 'eng_electrical', name: 'สาขาวิชาวิศวกรรมไฟฟ้า', degree: 'ป.ตรี' },
      { id: 'eng_ai', name: 'สาขาวิชาวิศวกรรมปัญญาประดิษฐ์และวิทยาการข้อมูล', degree: 'ป.ตรี' },
    ],
  },
  {
    id: 'fine_arts',
    name: 'คณะศิลปกรรมศาสตร์',
    nameEN: 'School of Fine & Applied Arts',
    color: 0xF39C12,
    departments: [
      { id: 'art_graphic', name: 'สาขาวิชาการออกแบบนิเทศศิลป์', degree: 'ป.ตรี' },
      { id: 'art_fashion', name: 'สาขาวิชาการออกแบบแฟชั่น', degree: 'ป.ตรี' },
      { id: 'art_design', name: 'สาขาวิชาศิลปะและการออกแบบ', degree: 'ป.ตรี' },
    ],
  },
  {
    id: 'economics',
    name: 'คณะเศรษฐศาสตร์และการลงทุน',
    nameEN: 'School of Economics & Investment',
    color: 0x16A085,
    departments: [
      { id: 'econ_bachelor', name: 'หลักสูตรเศรษฐศาสตรบัณฑิต', degree: 'ป.ตรี' },
    ],
  },
  {
    id: 'architecture',
    name: 'คณะสถาปัตยกรรมศาสตร์',
    nameEN: 'School of Architecture',
    color: 0x795548,
    departments: [
      { id: 'arch_5yr', name: 'สาขาวิชาสถาปัตยกรรม (หลักสูตร 5 ปี)', degree: 'ป.ตรี' },
      { id: 'arch_interior', name: 'สาขาวิชาสถาปัตยกรรมภายใน', degree: 'ป.ตรี' },
      { id: 'arch_master', name: 'สาขาวิชาสถาปัตยกรรม', degree: 'ป.โท' },
    ],
  },
  {
    id: 'international',
    name: 'หลักสูตรนานาชาติ',
    nameEN: 'International Programs',
    color: 0x2980B9,
    departments: [
      { id: 'intl_marketing', name: 'Marketing', degree: 'ป.ตรี' },
      { id: 'intl_entrepreneur', name: 'Entrepreneurship', degree: 'ป.ตรี' },
      { id: 'intl_media', name: 'Media and Communication', degree: 'ป.ตรี' },
      { id: 'intl_english', name: 'Business English', degree: 'ป.ตรี' },
      { id: 'intl_design', name: 'Creative Communication Design', degree: 'ป.ตรี' },
      { id: 'intl_tourism', name: 'International Tourism & Hospitality', degree: 'ป.ตรี' },
      { id: 'intl_culinary', name: 'Culinary Arts and Design', degree: 'ป.ตรี' },
      { id: 'intl_media_prod', name: 'Innovative Media Production', degree: 'ป.ตรี' },
      { id: 'intl_business', name: 'Business Administration', degree: 'ป.ตรี' },
      { id: 'intl_ai', name: 'AI Engineering and Entrepreneurship', degree: 'ป.ตรี' },
      { id: 'intl_film', name: 'Film, Series & Global Content Production', degree: 'ป.ตรี' },
      { id: 'intl_bilingual', name: 'Business Administration (Bilingual)', degree: 'ป.ตรี' },
      { id: 'intl_cs', name: 'Computer Science', degree: 'ป.ตรี' },
      { id: 'intl_tourism_master', name: 'M.A. Tourism & Hospitality Innovation', degree: 'ป.โท' },
      { id: 'intl_eng_master', name: 'M.Eng. Electrical & Computer Engineering', degree: 'ป.โท' },
      { id: 'intl_comm_master', name: 'M.C.A. Global Communication', degree: 'ป.โท' },
      { id: 'intl_mba', name: 'MBA (English Program)', degree: 'ป.โท' },
      { id: 'intl_mba_innovation', name: 'MBA Innovation Management', degree: 'ป.โท' },
      { id: 'intl_comm_phd', name: 'Ph.D. Global Communication', degree: 'ป.เอก' },
      { id: 'intl_eng_phd', name: 'D.Eng. Electrical & Computer Engineering', degree: 'ป.เอก' },
      { id: 'intl_kim_phd', name: 'Ph.D. Knowledge & Innovation Management', degree: 'ป.เอก' },
    ],
  },
  {
    id: 'chinese',
    name: 'หลักสูตรนานาชาติจีน',
    nameEN: 'Chinese International Program',
    color: 0xC0392B,
    departments: [
      { id: 'chinese_business', name: 'สาขาวิชาภาษาจีนธุรกิจ', degree: 'ป.ตรี' },
    ],
  },
];

export const DEGREE_LEVELS = [
  { id: 'bachelor', name: 'ปริญญาตรี', color: 0x3498DB },
  { id: 'master', name: 'ปริญญาโท', color: 0x9B59B6 },
  { id: 'doctorate', name: 'ปริญญาเอก', color: 0xF1C40F },
];

export const YEAR_ROLES = [
  { id: 'year1', name: 'ชั้นปีที่ 1' },
  { id: 'year2', name: 'ชั้นปีที่ 2' },
  { id: 'year3', name: 'ชั้นปีที่ 3' },
  { id: 'year4', name: 'ชั้นปีที่ 4' },
  { id: 'year5', name: 'ชั้นปีที่ 5' },
  { id: 'alumni', name: 'ศิษย์เก่า' },
];

export const CAMPUS_ROLES = [
  { id: 'rangsit', name: 'วิทยาเขตรังสิต' },
];
