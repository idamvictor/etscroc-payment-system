export function formatCohortRegistrationId(registrationNumber: number): string {
  return `ETS-COHORT-${String(registrationNumber).padStart(4, "0")}`;
}
