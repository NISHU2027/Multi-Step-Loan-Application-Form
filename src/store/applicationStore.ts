import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { LoanApplicationData, PreApprovalResult } from '../types/loan'
import { createInitialApplicationData } from '../utils/preApproval'
import { STORAGE_KEY } from '../utils/preApproval'

interface ApplicationState {
  currentStep: number
  data: LoanApplicationData
  preApproval: PreApprovalResult | null
  isSubmitted: boolean
  lastSavedAt: string | null
  setStep: (step: number) => void
  nextStep: () => void
  prevStep: () => void
  updateData: (partial: Partial<LoanApplicationData>) => void
  updateSection: <K extends keyof LoanApplicationData>(
    section: K,
    value: LoanApplicationData[K],
  ) => void
  setPreApproval: (result: PreApprovalResult | null) => void
  submitApplication: () => void
  resetApplication: () => void
  hasDraft: () => boolean
}

export const useApplicationStore = create<ApplicationState>()(
  persist(
    (set, get) => ({
      currentStep: 0,
      data: createInitialApplicationData(),
      preApproval: null,
      isSubmitted: false,
      lastSavedAt: null,

      setStep: (step) => set({ currentStep: step }),

      nextStep: () =>
        set((state) => ({
          currentStep: Math.min(state.currentStep + 1, 8),
        })),

      prevStep: () =>
        set((state) => ({
          currentStep: Math.max(state.currentStep - 1, 0),
        })),

      updateData: (partial) =>
        set((state) => ({
          data: { ...state.data, ...partial },
          lastSavedAt: new Date().toISOString(),
        })),

      updateSection: (section, value) =>
        set((state) => ({
          data: { ...state.data, [section]: value },
          lastSavedAt: new Date().toISOString(),
        })),

      setPreApproval: (result) => set({ preApproval: result }),

      submitApplication: () => set({ isSubmitted: true, lastSavedAt: new Date().toISOString() }),

      resetApplication: () =>
        set({
          currentStep: 0,
          data: createInitialApplicationData(),
          preApproval: null,
          isSubmitted: false,
          lastSavedAt: null,
        }),

      hasDraft: () => {
        const { data, isSubmitted } = get()
        if (isSubmitted) return false
        return (
          data.loanType !== null ||
          data.personalInfo.firstName !== '' ||
          data.personalInfo.email !== ''
        )
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        currentStep: state.currentStep,
        data: state.data,
        preApproval: state.preApproval,
        lastSavedAt: state.lastSavedAt,
      }),
    },
  ),
)
