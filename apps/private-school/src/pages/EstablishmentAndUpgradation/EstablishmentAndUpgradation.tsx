import { useEffect, useMemo, useRef } from 'react';
import ApplicationFormLayout from '../../common/components/ApplicationFormLayout/ApplicationFormLayout';
import StepPlaceholder from '../../common/components/StepPlaceholder/StepPlaceholder';
import { useFormSteps } from '../../common/hooks/useFormSteps';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { fetchForm1SectionDetails } from '../../redux/form1/form1Slice';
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
  const dispatch = useAppDispatch();
  const { activeIndex, goTo, next, progress } = useFormSteps(steps.length);
  const activeStep = steps[activeIndex];

  const generalInfoRef = useRef<GeneralInformationRef>(null);
  const { savingGeneralDetails, savedAppId, form1Heads } = useAppSelector(
    (state) => state.form1
  );

  // Active tab ka head object form1Heads.sideBarHeads se nikaalein
  const activeHeadItem = useMemo(() => {
    const sideBarHeads = form1Heads?.sideBarHeads ?? [];
    return sideBarHeads[activeIndex] ?? null;
  }, [form1Heads, activeIndex]);

  // AppId pehle activeHeadItem.appId (GetForm1Heads response) se lein, fallback mein savedAppId
  const resolvedAppId = useMemo(() => {
    const headAppId = Number(activeHeadItem?.appId ?? 0);
    if (headAppId > 0) return headAppId;
    return savedAppId && savedAppId > 0 ? savedAppId : 0;
  }, [activeHeadItem, savedAppId]);

  // Check karein ki valid appId mil chuka hai ya nahi
  const hasAppId = resolvedAppId > 0;

  // Active tab ka headCode
  const currentHeadCode = activeHeadItem?.headCode ?? '';

  // Jab bhi active tab change ho, form1Heads ke appId aur active headCode se section details fetch karein
  useEffect(() => {
    if (resolvedAppId > 0 && currentHeadCode) {
      dispatch(
        fetchForm1SectionDetails({
          appId: resolvedAppId,
          headCode: currentHeadCode,
        })
      );
    }
  }, [dispatch, resolvedAppId, currentHeadCode]);

  const handleStepChange = (index: number) => {
    if (index > 0 && !hasAppId) {
      return;
    }
    goTo(index);
  };

  const handleSaveAndNext = async () => {
    if (activeStep.key === 'general' && generalInfoRef.current) {
      const isSaved = await generalInfoRef.current.submitForm();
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
