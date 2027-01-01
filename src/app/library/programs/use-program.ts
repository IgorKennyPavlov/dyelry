import { useProgramsStore } from '@/store/programs-store'
export type TProgramParams = { programID: string }
export type TStepParams = { programID: string; stepID: string }
export const useProgram = (params: TProgramParams) => useProgramsStore((s) => s.programs.find((p) => p.id === params.programID))
