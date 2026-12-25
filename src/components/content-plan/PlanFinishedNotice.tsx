import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CalendarX } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { planProgress } from "@/lib/contentPlan";

/** Shown when the latest plan has run out, since daily posts stop until there is a new one. */
export function PlanFinishedNotice() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from("content_plans").select("created_at, days").eq("user_id", user.id)
        .order("created_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("profiles").select("publish_days_of_week").eq("user_id", user.id).maybeSingle(),
    ]).then(([{ data: plan }, { data: profile }]) => {
      if (plan) setFinished(planProgress(plan.created_at, plan.days, profile?.publish_days_of_week ?? []).finished);
    });
  }, [user]);

  if (!finished) return null;
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/40 bg-primary/5 px-4 py-3">
      <p className="flex items-start gap-2 text-sm">
        <CalendarX size={18} className="shrink-0 text-primary" />
        <span>
          <strong>Your content plan is finished.</strong> Daily posts are paused until you create a new one.
        </span>
      </p>
      {pathname !== "/content-plan" && (
        <Button size="sm" onClick={() => navigate("/content-plan")}>Create a new plan</Button>
      )}
    </div>
  );
}
