"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, DollarSign, FileText, AlertCircle } from "lucide-react";
import { format, differenceInDays, isPast } from "date-fns";
import { TenderTabProps } from "../tender/types";

interface AwardSnapshotProps extends TenderTabProps {
  contractPeriod?: { start: string; end: string };
  deliveryDeadline?: string;
  contractReference?: string;
}

export function AwardSnapshot({ tender, contractPeriod, deliveryDeadline, contractReference }: AwardSnapshotProps) {
  const awardDate = tender.awardDate ? new Date(tender.awardDate) : null;
  const deliveryDate = deliveryDeadline ? new Date(deliveryDeadline) : null;
  const contractEnd = contractPeriod?.end ? new Date(contractPeriod.end) : null;
  
  const daysToDelivery = deliveryDate ? differenceInDays(deliveryDate, new Date()) : null;
  const daysToContractEnd = contractEnd ? differenceInDays(contractEnd, new Date()) : null;
  const isDeliveryOverdue = deliveryDate ? isPast(deliveryDate) : false;
  const isContractExpiring = contractEnd ? daysToContractEnd !== null && daysToContractEnd <= 30 && daysToContractEnd > 0 : false;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Award Snapshot
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {awardDate && (
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  Award Date
                </div>
                <p className="text-lg font-semibold">{format(awardDate, "PPP")}</p>
              </div>
            )}

            {contractPeriod && (
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  Contract Period
                </div>
                <p className="text-lg font-semibold">
                  {format(new Date(contractPeriod.start), "MMM d, yyyy")} - {format(new Date(contractPeriod.end), "MMM d, yyyy")}
                </p>
                {daysToContractEnd !== null && (
                  <div className="flex items-center gap-2 mt-2">
                    {isContractExpiring && (
                      <Badge variant="destructive" className="text-xs">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Expires in {daysToContractEnd} days
                      </Badge>
                    )}
                    {daysToContractEnd > 30 && (
                      <Badge variant="secondary" className="text-xs">
                        {daysToContractEnd} days remaining
                      </Badge>
                    )}
                    {daysToContractEnd <= 0 && (
                      <Badge variant="destructive" className="text-xs">
                        Contract Expired
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <DollarSign className="h-4 w-4" />
                Contract Value
              </div>
              <p className="text-lg font-semibold">
                {tender.currency} {tender.value.toLocaleString()}
              </p>
            </div>

            {deliveryDate && (
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  Delivery Deadline
                </div>
                <p className="text-lg font-semibold">{format(deliveryDate, "PPP")}</p>
                {daysToDelivery !== null && (
                  <div className="flex items-center gap-2 mt-2">
                    {isDeliveryOverdue && (
                      <Badge variant="destructive" className="text-xs">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Overdue by {Math.abs(daysToDelivery)} days
                      </Badge>
                    )}
                    {!isDeliveryOverdue && daysToDelivery <= 7 && daysToDelivery > 0 && (
                      <Badge variant="destructive" className="text-xs">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Due in {daysToDelivery} days
                      </Badge>
                    )}
                    {!isDeliveryOverdue && daysToDelivery > 7 && (
                      <Badge variant="secondary" className="text-xs">
                        {daysToDelivery} days remaining
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            )}

            {contractReference && (
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <FileText className="h-4 w-4" />
                  Contract Reference
                </div>
                <p className="text-lg font-semibold">{contractReference}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

