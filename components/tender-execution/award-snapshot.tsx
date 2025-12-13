"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, FileText, AlertCircle } from "lucide-react";
import { format, differenceInDays, isPast } from "date-fns";
import { TenderTabProps } from "../tender/types";

interface AwardSnapshotProps extends TenderTabProps {
  contractPeriod?: { start: string; end: string };
  deliveryDeadline?: string;
  contractReference?: string;
}

export function AwardSnapshot({ tender, contractPeriod, deliveryDeadline }: AwardSnapshotProps) {
  const awardDate = tender.awardDate ? new Date(tender.awardDate) : null;
  const deliveryDate = deliveryDeadline ? new Date(deliveryDeadline) : null;
  const contractEnd = contractPeriod?.end ? new Date(contractPeriod.end) : null;
  
  const daysToDelivery = deliveryDate ? differenceInDays(deliveryDate, new Date()) : null;
  const daysToContractEnd = contractEnd ? differenceInDays(contractEnd, new Date()) : null;
  const isDeliveryOverdue = deliveryDate ? isPast(deliveryDate) : false;
  const isContractExpiring = contractEnd ? daysToContractEnd !== null && daysToContractEnd <= 30 && daysToContractEnd > 0 : false;

  return (
    <div>
      <Card className="max-h-40 overflow-hidden shadow-none p-1 " >
        <CardHeader className="">
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4" />
            Award Snapshot
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="flex flex-col md:flex-row gap-4 md:gap-8 items-center justify-between">
            {/* Award Date */}
            {awardDate && (
              <div className="flex flex-col items-center">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  Awarded
                </span>
                <span className="text-sm font-medium">{format(awardDate, "MMM d, yyyy")}</span>
              </div>
            )}

            {/* Contract Period */}
            {contractPeriod && (
              <div className="flex flex-col items-center">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  Contract
                </span>
                <span className="text-sm font-medium">
                  {format(new Date(contractPeriod.start), "MMM d, yyyy")} - {format(new Date(contractPeriod.end), "MMM d, yyyy")}
                </span>
                {daysToContractEnd !== null && (
                  <span className="mt-1">
                    {isContractExpiring && (
                      <Badge variant="destructive" className="text-xs py-0.5 px-1.5">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Expires in {daysToContractEnd}d
                      </Badge>
                    )}
                    {daysToContractEnd > 30 && (
                      <Badge variant="secondary" className="text-xs py-0.5 px-1.5">
                        {daysToContractEnd}d left
                      </Badge>
                    )}
                    {daysToContractEnd <= 0 && (
                      <Badge variant="destructive" className="text-xs py-0.5 px-1.5">
                        Expired
                      </Badge>
                    )}
                  </span>
                )}
              </div>
            )}

            {/* Delivery Deadline */}
            {deliveryDate && (
              <div className="flex flex-col items-center">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  Delivery Due
                </span>
                <span className="text-sm font-medium">{format(deliveryDate, "MMM d, yyyy")}</span>
                {daysToDelivery !== null && (
                  <span className="mt-1">
                    {isDeliveryOverdue && (
                      <Badge variant="destructive" className="text-xs py-0.5 px-1.5">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Overdue by {Math.abs(daysToDelivery)}d
                      </Badge>
                    )}
                    {!isDeliveryOverdue && daysToDelivery <= 7 && daysToDelivery > 0 && (
                      <Badge variant="destructive" className="text-xs py-0.5 px-1.5">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Due in {daysToDelivery}d
                      </Badge>
                    )}
                    {!isDeliveryOverdue && daysToDelivery > 7 && (
                      <Badge variant="secondary" className="text-xs py-0.5 px-1.5">
                        {daysToDelivery}d left
                      </Badge>
                    )}
                  </span>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
