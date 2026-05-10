import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUpsertProfile, getGetProfileQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useClerk } from "@clerk/react";
import { Building2, User, Calendar, MapPin, Phone, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

const profileSchema = z.object({
  organisationName: z.string().min(2, "Organisation name is required"),
  fullName: z.string().min(2, "Full name is required"),
  age: z.coerce.number().int().min(1).max(120),
  location: z.string().min(2, "Location is required"),
  mobileNumber: z.string().min(7, "A valid mobile number is required"),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function ProfileSetup() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { signOut } = useClerk();
  const upsertProfile = useUpsertProfile();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  });

  const onSubmit = async (data: ProfileFormValues) => {
    upsertProfile.mutate(
      { data },
      {
        onSuccess: (profile) => {
          queryClient.setQueryData(getGetProfileQueryKey(), profile);
          toast({ title: "Profile saved — welcome aboard!" });
        },
        onError: (err) => {
          toast({ title: "Failed to save profile", description: err.message, variant: "destructive" });
        },
      }
    );
  };

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-primary/5 via-background to-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-primary rounded-2xl mb-4">
            <User className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
            Complete Your Profile
          </h1>
          <p className="text-muted-foreground text-base">
            Please fill in all details below to continue using ContentFactory.
          </p>
        </div>

        <Card className="border-border/60 shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Account Details</CardTitle>
            <CardDescription>All fields are mandatory — you cannot proceed without completing this form.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

              {/* Organisation Name */}
              <div className="space-y-1.5">
                <Label htmlFor="organisationName" className="flex items-center gap-1.5 text-sm font-medium">
                  <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                  Organisation Name <span className="text-destructive ml-0.5">*</span>
                </Label>
                <Input
                  id="organisationName"
                  placeholder="e.g. Apex Medical Centre"
                  {...register("organisationName")}
                  className={errors.organisationName ? "border-destructive" : ""}
                />
                {errors.organisationName && (
                  <p className="text-xs text-destructive">{errors.organisationName.message}</p>
                )}
              </div>

              {/* Full Name */}
              <div className="space-y-1.5">
                <Label htmlFor="fullName" className="flex items-center gap-1.5 text-sm font-medium">
                  <User className="w-3.5 h-3.5 text-muted-foreground" />
                  Full Name <span className="text-destructive ml-0.5">*</span>
                </Label>
                <Input
                  id="fullName"
                  placeholder="e.g. Dr. Sarah Mitchell"
                  {...register("fullName")}
                  className={errors.fullName ? "border-destructive" : ""}
                />
                {errors.fullName && (
                  <p className="text-xs text-destructive">{errors.fullName.message}</p>
                )}
              </div>

              {/* Age + Mobile (side by side) */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="age" className="flex items-center gap-1.5 text-sm font-medium">
                    <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                    Age <span className="text-destructive ml-0.5">*</span>
                  </Label>
                  <Input
                    id="age"
                    type="number"
                    placeholder="e.g. 35"
                    min={1}
                    max={120}
                    {...register("age")}
                    className={errors.age ? "border-destructive" : ""}
                  />
                  {errors.age && (
                    <p className="text-xs text-destructive">{errors.age.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="mobileNumber" className="flex items-center gap-1.5 text-sm font-medium">
                    <Phone className="w-3.5 h-3.5 text-muted-foreground" />
                    Mobile Number <span className="text-destructive ml-0.5">*</span>
                  </Label>
                  <Input
                    id="mobileNumber"
                    type="tel"
                    placeholder="+1 555 000 0000"
                    {...register("mobileNumber")}
                    className={errors.mobileNumber ? "border-destructive" : ""}
                  />
                  {errors.mobileNumber && (
                    <p className="text-xs text-destructive">{errors.mobileNumber.message}</p>
                  )}
                </div>
              </div>

              {/* Location */}
              <div className="space-y-1.5">
                <Label htmlFor="location" className="flex items-center gap-1.5 text-sm font-medium">
                  <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                  Location <span className="text-destructive ml-0.5">*</span>
                </Label>
                <Input
                  id="location"
                  placeholder="e.g. New York, USA"
                  {...register("location")}
                  className={errors.location ? "border-destructive" : ""}
                />
                {errors.location && (
                  <p className="text-xs text-destructive">{errors.location.message}</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full mt-2"
                disabled={isSubmitting || upsertProfile.isPending}
              >
                {upsertProfile.isPending ? "Saving…" : "Save & Continue"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="mt-4 text-center">
          <button
            onClick={() => signOut()}
            className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1.5 mx-auto transition-colors"
          >
            <LogOut className="w-3 h-3" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
