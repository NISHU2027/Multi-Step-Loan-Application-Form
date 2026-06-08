export interface AddressSuggestion {
  id: string
  label: string
  line1: string
  line2: string
  city: string
  state: string
  pincode: string
}

const INDIAN_ADDRESSES: AddressSuggestion[] = [
  {
    id: '1',
    label: '42 MG Road, Bangalore',
    line1: '42, Mahatma Gandhi Road',
    line2: 'Near Trinity Metro',
    city: 'Bangalore',
    state: 'Karnataka',
    pincode: '560001',
  },
  {
    id: '2',
    label: '15 Linking Road, Mumbai',
    line1: '15, Linking Road',
    line2: 'Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400050',
  },
  {
    id: '3',
    label: '88 Connaught Place, Delhi',
    line1: '88, Connaught Place',
    line2: 'Block C',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110001',
  },
  {
    id: '4',
    label: '23 Park Street, Kolkata',
    line1: '23, Park Street',
    line2: 'Near Flurys',
    city: 'Kolkata',
    state: 'West Bengal',
    pincode: '700016',
  },
  {
    id: '5',
    label: '7 Anna Salai, Chennai',
    line1: '7, Anna Salai',
    line2: 'Teynampet',
    city: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '600018',
  },
  {
    id: '6',
    label: '101 Hitech City, Hyderabad',
    line1: '101, Hitech City Main Road',
    line2: 'Phase 2',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500081',
  },
  {
    id: '7',
    label: '56 FC Road, Pune',
    line1: '56, Fergusson College Road',
    line2: 'Shivajinagar',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411004',
  },
  {
    id: '8',
    label: '34 SG Highway, Ahmedabad',
    line1: '34, SG Highway',
    line2: 'Satellite',
    city: 'Ahmedabad',
    state: 'Gujarat',
    pincode: '380015',
  },
]

export async function searchAddresses(query: string): Promise<AddressSuggestion[]> {
  await new Promise((r) => setTimeout(r, 200))

  if (!query || query.length < 2) return []

  const q = query.toLowerCase()
  return INDIAN_ADDRESSES.filter(
    (addr) =>
      addr.label.toLowerCase().includes(q) ||
      addr.city.toLowerCase().includes(q) ||
      addr.pincode.includes(q) ||
      addr.state.toLowerCase().includes(q),
  )
}

export function validatePincodeState(pincode: string, state: string): boolean {
  const prefix = pincode.slice(0, 1)
  const statePrefixes: Record<string, string[]> = {
    Karnataka: ['5'],
    Maharashtra: ['4'],
    Delhi: ['1'],
    'West Bengal': ['7'],
    'Tamil Nadu': ['6'],
    Telangana: ['5'],
    Gujarat: ['3'],
  }

  const allowed = statePrefixes[state]
  if (!allowed) return true
  return allowed.includes(prefix)
}
