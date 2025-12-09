import { WelcomeSection } from "@/components/dashboard/welcome-section";
import { ImmediateDeadlines } from "@/components/dashboard/immediate-deadlines";
import { TenderPipelineOverview } from "@/components/dashboard/tender-pipeline-overview";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { TendraAIAssistant } from "@/components/ai-elements/tendra-ai-assistant";

function DashboardPage() {

  return (
    <div className="-m-4">
      {/* Welcome Section */}
      <WelcomeSection />

      {/* Main Content Grid */}
      <div className="  px-4 pb-8">
        <div className=" grid grid-cols-1 lg:grid-cols-[60%_39%] gap-0">
          {/* Left Side - 2/3 width: Immediate Deadlines and Tender Pipeline Overview */}
          <div className="space-y-6 grid grid-cols-1  gap-4 ">
            {/* <QuickActions /> */}
            <ImmediateDeadlines />
            <TenderPipelineOverview />
          </div>

          {/* Right Side - 1/3 width: AI Assistant */}
          <div className="h-full">
          <TendraAIAssistant />
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
