const INVALID_PANS = new Set(['AAAAA1111A', 'BBBBB2222B'])

export interface PanVerificationResult {
  success: boolean
  registeredName?: string
  message: string
}

export interface AadhaarVerificationResult {
  success: boolean
  maskedNumber?: string
  message: string
}

export async function verifyPan(pan: string, expectedName?: string): Promise<PanVerificationResult> {
  await delay(1200)

  const normalized = pan.toUpperCase().trim()
  if (INVALID_PANS.has(normalized)) {
    return { success: false, message: 'PAN not found in ITD records' }
  }

  const registeredName = expectedName
    ? expectedName.toUpperCase()
    : `REGISTERED NAME FOR ${normalized.slice(0, 5)}`

  return {
    success: true,
    registeredName,
    message: 'PAN verified successfully with Income Tax Department',
  }
}

export async function sendAadhaarOtp(aadhaar: string): Promise<{ success: boolean; message: string }> {
  await delay(800)

  if (aadhaar.endsWith('0000')) {
    return { success: false, message: 'Unable to send OTP to this Aadhaar number' }
  }

  return { success: true, message: 'OTP sent to Aadhaar-linked mobile number ending ****3210' }
}

export async function verifyAadhaarOtp(
  aadhaar: string,
  otp: string,
): Promise<AadhaarVerificationResult> {
  await delay(1000)

  if (otp !== '123456') {
    return { success: false, message: 'Invalid OTP. Use 123456 for demo verification.' }
  }

  const masked = `XXXX-XXXX-${aadhaar.slice(-4)}`
  return {
    success: true,
    maskedNumber: masked,
    message: 'Aadhaar verified via UIDAI simulation',
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
