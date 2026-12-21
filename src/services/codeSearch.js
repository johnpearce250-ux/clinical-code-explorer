const ENDPOINTS = {
  icd10cm: 'https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search',
  hcpcs: 'https://clinicaltables.nlm.nih.gov/api/hcpcs/v3/search',
};

function getHcpcsCategory(code) {
  if (!code) return 'HCPCS Level II';
  const prefix = code.charAt(0).toUpperCase();
  const map = {
    A: 'Transportation, Medical/Surgical Supplies',
    B: 'Enteral & Parenteral Therapy',
    E: 'Durable Medical Equipment (DME)',
    G: 'Procedures / Professional Services (Temp)',
    J: 'Drugs Administered (Non-Oral)',
    K: 'Temporary DME',
    L: 'Orthotics & Prosthetics',
    Q: 'Temporary Codes',
  };
  return map[prefix] || 'HCPCS Level II';
}

export async function searchClinicalCodes({ codeSet, terms, signal, maxList = 25 }) {
  const isHcpcs = codeSet === 'hcpcs';
  const baseUrl = ENDPOINTS[codeSet] || ENDPOINTS.icd10cm;

  const url = isHcpcs
    ? `${baseUrl}?sf=code,short_desc,long_desc&df=code,long_desc&terms=${encodeURIComponent(
        terms
      )}&maxList=${maxList}`
    : `${baseUrl}?sf=code,name&terms=${encodeURIComponent(terms)}&maxList=${maxList}`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`HTTP error: ${response.status}`);
  }

  const data = await response.json();
  const rawMatches = Array.isArray(data[3]) ? data[3] : [];

  return rawMatches.map(([code, description]) =>
    isHcpcs
      ? {
          code,
          description: description || 'No description available',
          codeSet: 'HCPCS',
          category: getHcpcsCategory(code),
          billable: true,
        }
      : {
          code,
          description: description || 'No description available',
          codeSet: 'ICD-10-CM',
          category: getIcdCategory(code),
          billable: code.length >= 4,
        }
  );
}



function getIcdCategory(code) {
  if (!code) return 'General';
  const prefix = code.charAt(0).toUpperCase();
  const chapterMap = {
    A: 'Infectious Diseases',
    B: 'Infectious Diseases',
    C: 'Neoplasms',
    D: 'Blood & Immune Disorders',
    E: 'Endocrine & Metabolic',
    F: 'Mental & Neurodevelopmental',
    G: 'Nervous System',
    H: 'Eye, Adnexa & Ear',
    I: 'Circulatory System',
    J: 'Respiratory System',
    K: 'Digestive System',
    L: 'Skin & Subcutaneous',
    M: 'Musculoskeletal System',
    N: 'Genitourinary System',
    O: 'Pregnancy & Childbirth',
    P: 'Perinatal Conditions',
    Q: 'Congenital Malformations',
    R: 'Symptoms & Clinical Findings',
    S: 'Injury & Poisoning',
    T: 'Injury & Poisoning',
    Z: 'Factors Influencing Health Status',
  };
  return chapterMap[prefix] || 'Clinical Diagnoses';
}
