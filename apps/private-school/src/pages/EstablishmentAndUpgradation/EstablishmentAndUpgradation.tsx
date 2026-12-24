import { useRef } from 'react';
import ApplicationFormLayout from '../../common/components/ApplicationFormLayout/ApplicationFormLayout';
import StepPlaceholder from '../../common/components/StepPlaceholder/StepPlaceholder';
import { useFormSteps } from '../../common/hooks/useFormSteps';
import { useAppSelector } from '../../redux/hooks';
import BuildingDetails from './components/BuildingDetails/BuildingDetails';
import ClassRoomDetails from './components/ClassRoomDetails/ClassRoomDetails';
import CommitteeMembers from './components/CommitteeMembers/CommitteeMembers';
import Enclosures from './components/Enclosures/Enclosures';
import FeeDetails from './components/FeeDetails/FeeDetails';
import FeeStructure from './components/FeeStructure/FeeStructure';
import GeneralInformation, {
  GeneralInformationRef,
} from './components/GeneralInformation/GeneralInformation';
import LandDetails from './components/LandDetails/LandDetails';
import ManagingCommittee from './components/ManagingCommittee/ManagingCommittee';
import StaffDetails from './components/StaffDetails/StaffDetails';
import StaffStatement from './components/StaffStatement/StaffStatement';
import { steps } from './data/steps';

/* ---------- Page ---------- */

export function EstablishmentAndUpgradation() {
  const { activeIndex, goTo, next, progress } = useFormSteps(steps.length);
  const activeStep = steps[activeIndex];

  const generalInfoRef = useRef<GeneralInformationRef>(null);
  const { savingGeneralDetails, savedAppId } = useAppSelector(
    (state) => state.form1
  );

  // Check karein ki valid appId mil chuka hai ya nahi
  const hasAppId = Boolean(savedAppId && savedAppId > 0);

  const handleStepChange = (index: number) => {
    // Jab tak appId na mile, step 0 (General Information) ke alawa kisi tab par na jane dein
    if (index > 0 && !hasAppId) {
      return;
    }
    goTo(index);
  };

  const handleSaveAndNext = async () => {
    if (activeStep.key === 'general' && generalInfoRef.current) {
      const isSaved = await generalInfoRef.current.submitForm();
      // Sirf tabhi next tab par jayein jab API save ho aur valid appId mil jaye
      if (isSaved) {
        next();
      }
      return;
    }

    if (!hasAppId) {
      return;
    }

    next();
  };

  const handleReset = () => {
    if (activeStep.key === 'general' && generalInfoRef.current) {
      generalInfoRef.current.resetForm();
      return;
    }
    goTo(0);
  };

  const stepViews: Record<string, React.ReactNode> = {
    general: <GeneralInformation ref={generalInfoRef} />,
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
      isSaving={savingGeneralDetails}
      hasAppId={hasAppId}
      onStepChange={handleStepChange}
      onReset={handleReset}
      onNext={handleSaveAndNext}
    >
      {stepViews[activeStep.key] ?? (
        <StepPlaceholder title={activeStep.label} />
      )}
    </ApplicationFormLayout>
  );
}

export default EstablishmentAndUpgradation;