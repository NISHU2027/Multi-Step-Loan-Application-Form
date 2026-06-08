import { test, expect, type Page } from '@playwright/test'
import path from 'path'
import { fileURLToPath } from 'url'
import { seedApplicationState, resumeIfNeeded } from './helpers'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

async function fillPersonalLoanBasics(page: Page) {
  await page.getByTestId('loan-type-personal').click()
  await page.getByTestId('next-step').click()

  await page.getByTestId('first-name').fill('Rajesh')
  await page.getByTestId('last-name').fill('Kumar')
  await page.getByTestId('email').fill('rajesh.kumar@example.com')
  await page.getByTestId('phone').fill('9876543210')
  await page.getByTestId('dob').fill('1990-05-15')
  await page.getByTestId('gender').selectOption('male')
  await page.getByTestId('next-step').click()
}

async function verifyIdentity(page: Page) {
  await page.getByTestId('pan-input').fill('ABCDE1234F')
  await page.getByTestId('pan-name').fill('RAJESH KUMAR')
  await page.getByTestId('verify-pan').click()
  await expect(page.getByTestId('pan-verified')).toBeVisible({ timeout: 5000 })

  await page.getByTestId('aadhaar-input').fill('234567890123')
  await page.getByTestId('send-aadhaar-otp').click()
  await page.getByTestId('aadhaar-otp').fill('123456')
  await page.getByTestId('verify-aadhaar-otp').click()
  await expect(page.getByTestId('aadhaar-verified')).toBeVisible({ timeout: 5000 })
  await page.getByTestId('next-step').click()
}

async function fillAddress(page: Page) {
  await page.getByTestId('address-search-input').fill('Bangalore')
  await page.getByTestId('address-suggestion-1').click()
  await page.getByTestId('residence-type').selectOption('owned')
  await page.getByTestId('years-at-address').fill('3')
  await page.getByTestId('next-step').click()
}

async function fillEmployment(page: Page) {
  await page.getByTestId('employment-type').selectOption('salaried')
  await page.getByTestId('employer-name').fill('Tech Solutions Pvt Ltd')
  await page.getByTestId('designation').fill('Software Engineer')
  await page.getByTestId('monthly-income').fill('75000')
  await page.getByTestId('years-employed').fill('5')
  await page.getByTestId('next-step').click()
}

async function fillLoanDetails(page: Page) {
  await page.getByTestId('loan-amount').fill('300000')
  await page.getByTestId('tenure-months').fill('36')
  await page.getByTestId('loan-purpose').selectOption('medical')
  await page.getByTestId('next-step').click()
}

async function uploadDocuments(page: Page) {
  const fixturePath = path.join(__dirname, 'fixtures', 'test-id.png')

  for (const category of ['idProof', 'addressProof', 'incomeProof']) {
    await page.getByTestId(`file-input-${category}`).setInputFiles(fixturePath)
    await expect(page.getByTestId(`document-upload-${category}`).locator('img')).toBeVisible()
  }
  await page.getByTestId('next-step').click()
}

async function drawSignature(page: Page) {
  const wrapper = page.getByTestId('signature-canvas-wrapper')
  const canvas = wrapper.locator('canvas')
  const box = await canvas.boundingBox()
  if (!box) throw new Error('Canvas not found')

  await page.mouse.move(box.x + 20, box.y + 20)
  await page.mouse.down()
  await page.mouse.move(box.x + 100, box.y + 60, { steps: 10 })
  await page.mouse.move(box.x + 180, box.y + 30, { steps: 10 })
  await page.mouse.up()
  await expect(page.getByTestId('signature-captured')).toBeVisible()
}

test.describe('Loan Application Wizard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
  })

  test('displays wizard with 9 steps progress', async ({ page }) => {
    await expect(page.getByTestId('loan-wizard')).toBeVisible()
    await expect(page.getByTestId('progress-bar')).toBeVisible()
    await expect(page.getByTestId('step-indicator-0')).toBeVisible()
    await expect(page.getByTestId('step-indicator-8')).toBeVisible()
  })

  test('validates loan type selection', async ({ page }) => {
    await page.getByTestId('next-step').click()
    await expect(page.getByText('Please select a loan type')).toBeVisible()
  })

  test('validates personal info in real-time', async ({ page }) => {
    await page.getByTestId('loan-type-personal').click()
    await page.getByTestId('next-step').click()

    await page.getByTestId('first-name').fill('A')
    await page.getByTestId('next-step').click()
    await expect(page.getByText('First name must be at least 2 characters')).toBeVisible()
  })

  test('completes personal loan application end-to-end', async ({ page }) => {
    await fillPersonalLoanBasics(page)
    await verifyIdentity(page)
    await fillAddress(page)
    await fillEmployment(page)
    await fillLoanDetails(page)
    await uploadDocuments(page)

    await page.getByTestId('generate-pre-approval').click()
    await expect(page.getByTestId('pre-approval-summary')).toBeVisible()
    await expect(page.getByTestId('reference-number')).toBeVisible()

    await page.getByTestId('next-step').click()
    await drawSignature(page)
    await page.getByTestId('consent-checkbox').check()
    await page.getByTestId('submit-application').click()

    await expect(page.getByTestId('submission-success')).toBeVisible({ timeout: 5000 })
  })

  test('home loan shows conditional property fields', async ({ page }) => {
    await seedApplicationState(page, {
      currentStep: 5,
      data: {
        loanType: 'home',
        employment: { monthlyIncome: 100000 },
      },
    })
    await page.reload()
    await resumeIfNeeded(page)

    await expect(page.getByTestId('property-type')).toBeVisible()
    await expect(page.getByTestId('property-value')).toBeVisible()
    await expect(page.getByTestId('down-payment')).toBeVisible()
    await expect(page.getByTestId('loan-purpose')).not.toBeVisible()
  })

  test('business loan shows business employment fields', async ({ page }) => {
    await seedApplicationState(page, {
      currentStep: 4,
      data: { loanType: 'business' },
    })
    await page.reload()
    await resumeIfNeeded(page)

    await expect(page.getByTestId('business-name')).toBeVisible()
    await expect(page.getByTestId('annual-turnover')).toBeVisible()
    await expect(page.getByTestId('employer-name')).not.toBeVisible()
  })

  test('cross-step EMI validation rejects excessive loan amount', async ({ page }) => {
    await seedApplicationState(page, {
      currentStep: 5,
      data: {
        loanType: 'personal',
        employment: { monthlyIncome: 20000 },
      },
    })
    await page.reload()
    await resumeIfNeeded(page)

    await page.getByTestId('loan-amount').fill('500000')
    await page.getByTestId('tenure-months').fill('12')
    await page.getByTestId('loan-purpose').selectOption('medical')
    await page.getByTestId('next-step').click()

    await expect(page.getByText('EMI cannot exceed 50% of monthly income')).toBeVisible()
  })

  test('PAN name mismatch fails verification', async ({ page }) => {
    await page.getByTestId('loan-type-personal').click()
    await page.getByTestId('next-step').click()

    await page.getByTestId('first-name').fill('Rajesh')
    await page.getByTestId('last-name').fill('Kumar')
    await page.getByTestId('email').fill('raj@example.com')
    await page.getByTestId('phone').fill('9876543210')
    await page.getByTestId('dob').fill('1990-01-01')
    await page.getByTestId('gender').selectOption('male')
    await page.getByTestId('next-step').click()

    await page.getByTestId('pan-input').fill('ABCDE1234F')
    await page.getByTestId('pan-name').fill('COMPLETELY DIFFERENT NAME')
    await page.getByTestId('verify-pan').click()
    await expect(page.getByTestId('pan-failed')).toBeVisible({ timeout: 5000 })
  })

  test('auto-save and resume draft', async ({ page }) => {
    await page.getByTestId('loan-type-personal').click()
    await page.getByTestId('next-step').click()
    await page.getByTestId('first-name').fill('Draft')
    await page.getByTestId('last-name').fill('User')

    await page.waitForTimeout(600)

    const saved = await page.evaluate(() => localStorage.getItem('loan-application-draft'))
    expect(saved).toBeTruthy()
    expect(saved).toContain('Draft')

    await page.reload()
    await expect(page.getByTestId('resume-banner')).toBeVisible()
    await page.getByTestId('resume-draft').click()
    await expect(page.getByTestId('step-personal-info')).toBeVisible()
    await expect(page.getByTestId('first-name')).toHaveValue('Draft')
  })

  test('address autocomplete fills address fields', async ({ page }) => {
    await seedApplicationState(page, {
      currentStep: 3,
      data: { loanType: 'personal' },
    })
    await page.reload()
    await resumeIfNeeded(page)

    await page.getByTestId('address-search-input').fill('Mumbai')
    await page.getByTestId('address-suggestion-2').click()

    await expect(page.getByTestId('address-line1')).toHaveValue('15, Linking Road')
    await expect(page.getByTestId('city')).toHaveValue('Mumbai')
    await expect(page.getByTestId('pincode')).toHaveValue('400050')
  })

  test('requires all documents before proceeding', async ({ page }) => {
    await seedApplicationState(page, {
      currentStep: 6,
      data: { loanType: 'personal', documents: [] },
    })
    await page.reload()
    await resumeIfNeeded(page)

    await page.getByTestId('next-step').click()
    await expect(page.getByTestId('documents-error')).toBeVisible()
  })
})
