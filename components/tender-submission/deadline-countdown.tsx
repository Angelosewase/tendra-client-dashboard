import { Card } from "@/components/ui/card";
import { Clock, Calendar } from "lucide-react";
import { useEffect, useState } from "react";

interface DeadlineCountdownProps {
  deadline: Date;
}

export const DeadlineCountdown = ({ deadline }: DeadlineCountdownProps) => {
  const [timeRemaining, setTimeRemaining] = useState(calculateTimeRemaining());

  function calculateTimeRemaining() {
    const now = new Date().getTime();
    const deadlineTime = deadline.getTime();
    const difference = deadlineTime - now;

    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
    }

    return {
      total: difference,
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining(calculateTimeRemaining());
    }, 1000);

    return () => clearInterval(timer);
  }, [deadline]);

  const getUrgencyColor = () => {
    const hoursRemaining = timeRemaining.total / (1000 * 60 * 60);
    if (hoursRemaining < 2) return "border-red-500 bg-red-50";
    if (hoursRemaining < 24) return "border-amber-500 bg-amber-50";
    return "border-blue-500 bg-blue-50";
  };

  const getUrgencyText = () => {
    const hoursRemaining = timeRemaining.total / (1000 * 60 * 60);
    if (hoursRemaining < 2) return "URGENT - Submit immediately!";
    if (hoursRemaining < 24) return "Less than 24 hours remaining";
    if (hoursRemaining < 72) return "Deadline approaching soon";
    return "Time remaining until deadline";
  };

  return (
    <Card className={`px-3 py-3 ${getUrgencyColor()} transition-all`}>
      <div className="flex items-center justify-between ">
        <h3 className="text-lg font-semibold text-gray-900">
          Submission Deadline
        </h3>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Calendar className="w-4 h-4" />
          <span>{deadline.toLocaleString()}</span>
        </div>
      </div>

      {timeRemaining.total > 0 ? (
        <>
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: "Days", value: timeRemaining.days },
              { label: "Hours", value: timeRemaining.hours },
              { label: "Minutes", value: timeRemaining.minutes },
              { label: "Seconds", value: timeRemaining.seconds },
            ].map((unit) => (
              <div key={unit.label} className="text-center flex items-center gap-2">
                <div className="text-3xl font-bold text-blue-600 mb-1">
                  {unit.value.toString().padStart(2, "0")}
                </div>
                <div className="text-xs text-gray-500 uppercase">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
{/* 
          <p className="text-sm font-medium text-center text-gray-900">
            {getUrgencyText()}
          </p> */}
        </>
      ) : (
        <div className="text-center py-2">
          <p className="text-lg font-semibold text-red-600">
            Deadline has passed
          </p>
          <p className="text-sm text-gray-500 mt-1">
            This tender is no longer accepting submissions
          </p>
        </div>
      )}
    </Card>
  );
};
