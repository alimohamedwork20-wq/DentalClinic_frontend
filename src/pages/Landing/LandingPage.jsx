import { CalendarCheck, FileHeart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import AppLink from "@/components/AppLink";
import { useLocalization } from "@/context/LocalizationContext";

export default function LandingPage() {
  const { localize } = useLocalization("Landing");
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2 font-display text-xl font-bold">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground"><Sparkles className="h-5 w-5" /></span>{localize("Landing:Texts:SmileClinic")}
          
        </div>
        <Button asChild variant="outline"><AppLink to="/auth">{localize("Landing:Texts:SignIn")}</AppLink></Button>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-20 pt-10">
        <section className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <span className="inline-block rounded-full bg-accent px-3 py-1 text-sm text-accent-foreground">{localize("Landing:Texts:YourSmileStartsHere")}</span>
            <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">{localize("Landing:Texts:BookYourAppointmentWithTheDentist")}
               <span className="text-primary">{localize("Landing:Texts:InAFewSimpleSteps")}</span>
            </h1>
            <p className="mt-5 text-lg text-muted-foreground">{localize("Landing:Texts:CreateYourMedicalFileChooseTheAppropriateServiceAndTimeAndFollowUpOnYourVisitsAndTreatmentFromOnePlace")}
              
            </p>
            <div className="mt-8 flex gap-3">
              <Button asChild size="lg"><AppLink to="/auth">{localize("Landing:Texts:BookYourAppointmentNow")}</AppLink></Button>
              <Button asChild size="lg" variant="secondary"><AppLink to="/auth">{localize("Landing:Texts:StaffLogin")}</AppLink></Button>
            </div>
          </div>
          <div className="relative rounded-3xl bg-gradient-to-br from-primary to-sidebar p-8 text-primary-foreground shadow-xl">
            <div className="space-y-4">
              {[
                { icon: FileHeart, t: localize("Landing:Texts:SimplifiedMedicalRecord"), d: localize("Landing:Texts:YourDataAndVisitsAreStoredSecurely") },
                { icon: CalendarCheck, t: localize("Landing:Texts:ImmediateBookingAndConfirmation"), d: localize("Landing:Texts:ScheduleOrganizedByDate") },
              ].map((x) => (
                <div key={x.t} className="flex items-center gap-4 rounded-2xl bg-card/10 p-4 backdrop-blur">
                  <x.icon className="h-8 w-8 shrink-0" />
                  <div>
                    <div className="font-semibold">{x.t}</div>
                    <div className="text-sm opacity-80">{x.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
