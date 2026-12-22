import ApplicationFormLayout from '../../common/components/ApplicationFormLayout/ApplicationFormLayout';
import StepPlaceholder from '../../common/components/StepPlaceholder/StepPlaceholder';
import { useFormSteps } from '../../common/hooks/useFormSteps';
import BuildingDetails from './components/BuildingDetails/BuildingDetails';
import ClassRoomDetails from './components/ClassRoomDetails/ClassRoomDetails';
import CommitteeMembers from './components/CommitteeMembers/CommitteeMembers';
import Enclosures from './components/Enclosures/Enclosures';
import FeeDetails from './components/FeeDetails/FeeDetails';
import FeeStructure from './components/FeeStructure/FeeStructure';
import GeneralInformation from './components/GeneralInformation/GeneralInformation';
import LandDetails from './components/LandDetails/LandDetails';
import ManagingCommittee from './components/ManagingCommittee/ManagingCommittee';
import StaffDetails from './components/StaffDetails/StaffDetails';
import StaffStatement from './components/StaffStatement/StaffStatement';
import { steps } from './data/steps';

/* ---------- Page ---------- */

export function EstablishmentAndUpgradation() {
  const { activeIndex, goTo, next, progress } = useFormSteps(steps.length);
  const activeStep = steps[activeIndex];

  /* Add each step here as you build it, keyed by the key in data/steps.ts */
  const stepViews: Record<string, React.ReactNode> = {
    general: <GeneralInformation />,
    'managing-committee': <ManagingCommittee />,
    'committee-members': <CommitteeMembers />,
    'land-details': <LandDetails />,
    'building-details': <BuildingDetails />,
    'class-rooms': <ClassRoomDetails />,
    'staff-statement': <StaffStatement />,
    'staff-details': <StaffDetails />,
    'fee-structure': <FeeStructure />,
    'fee-details': <FeeDetails />,
    enclosures: <Enclosures />,
  };

  return (
    <ApplicationFormLayout
      breadcrumbs={['Dashboard', 'Apply New Application', 'Form I']}
      title="Application for Establishment of new school (Form-I)"
      note="[See Rule 29(1)] · * Mandatory fields"
      steps={steps}
      activeIndex={activeIndex}
      progress={progress}
      onStepChange={goTo}
      onReset={() => goTo(0)}
      onNext={next}
    >
      {stepViews[activeStep.key] ?? (
        <StepPlaceholder title={activeStep.label} />
      )}
    </ApplicationFormLayout>
  );
}

export default EstablishmentAndUpgradation;
