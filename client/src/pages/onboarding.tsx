import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Activity, ChevronRight, ChevronLeft, User, Ruler, Scale, Zap, Target, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import { apiRequest } from "@/lib/queryClient";

const profileSchema = z.object({
  age: z.coerce.number().min(13, "Must be at least 13 years old").max(120, "Please enter a valid age"),
  biologicalSex: z.enum(["male", "female"]),
  heightFt: z.coerce.number().min(3, "Please enter a valid height").max(8, "Please enter a valid height"),
  heightIn: z.coerce.number().min(0).max(11).default(0),
  weightLb: z.coerce.number().min(50, "Please enter a valid weight").max(700, "Please enter a valid weight"),
  activityLevel: z.enum(["sedentary", "light", "moderate", "active", "very_active"]),
  primaryGoal: z.enum(["lose_weight", "build_muscle", "improve_fitness", "maintain", "flexibility"]),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const steps = [
  { id: 1, title: "Basic Info", icon: User },
  { id: 2, title: "Measurements", icon: Ruler },
  { id: 3, title: "Activity", icon: Zap },
  { id: 4, title: "Goal", icon: Target },
];

const activityLevels = [
  { value: "sedentary", label: "Sedentary", description: "Little to no exercise" },
  { value: "light", label: "Light", description: "Light exercise 1-3 days/week" },
  { value: "moderate", label: "Moderate", description: "Moderate exercise 3-5 days/week" },
  { value: "active", label: "Active", description: "Hard exercise 6-7 days/week" },
  { value: "very_active", label: "Very Active", description: "Intense exercise daily" },
];

const goals = [
  { value: "lose_weight", label: "Lose Weight", description: "Reduce body fat and get leaner" },
  { value: "build_muscle", label: "Build Muscle", description: "Gain strength and muscle mass" },
  { value: "improve_fitness", label: "Improve Fitness", description: "Better overall health and endurance" },
  { value: "maintain", label: "Maintain", description: "Keep current weight and fitness" },
  { value: "flexibility", label: "Flexibility", description: "Improve mobility and flexibility" },
];

export default function OnboardingPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, refreshProfile } = useAuth();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      age: "" as unknown as number,
      biologicalSex: undefined,
      heightFt: "" as unknown as number,
      heightIn: 0,
      weightLb: "" as unknown as number,
      activityLevel: undefined,
      primaryGoal: undefined,
    },
  });

  const progress = (currentStep / steps.length) * 100;

  const canProceed = () => {
    const values = form.getValues();
    switch (currentStep) {
      case 1:
        return values.age !== "" && values.age !== undefined && values.biologicalSex;
      case 2:
        return values.heightFt !== "" && values.heightFt !== undefined && values.weightLb !== "" && values.weightLb !== undefined;
      case 3:
        return values.activityLevel;
      case 4:
        return values.primaryGoal;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = async () => {
    if (!user) return;
    const values = form.getValues();
    const result = profileSchema.safeParse(values);
    if (!result.success) {
      const firstError = result.error.errors[0];
      toast({
        title: "Error",
        description: firstError?.message || "Please check your inputs and try again.",
        variant: "destructive",
      });
      return;
    }
    setIsSubmitting(true);
    try {
      await apiRequest("POST", "/api/profile", {
        userId: user.id,
        age: result.data.age,
        biologicalSex: result.data.biologicalSex,
        heightFt: result.data.heightFt,
        heightIn: result.data.heightIn,
        weightLb: result.data.weightLb,
        activityLevel: result.data.activityLevel,
        primaryGoal: result.data.primaryGoal,
      });
      await refreshProfile();
      toast({ title: "Profile complete!", description: "Your personalized plan is being generated." });
      setLocation("/");
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save profile",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md gradient-primary flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Complete Your Profile</h1>
            <p className="text-sm text-muted-foreground">Step {currentStep} of {steps.length}</p>
          </div>
        </div>
      </header>

      {/* Progress bar */}
      <div className="px-6 py-4">
        <Progress value={progress} className="h-2" />
        <div className="flex justify-between mt-4">
          {steps.map((step) => (
            <div
              key={step.id}
              className={`flex items-center gap-2 text-sm ${
                step.id <= currentStep ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  step.id < currentStep
                    ? "bg-primary text-primary-foreground"
                    : step.id === currentStep
                    ? "border-2 border-primary text-primary"
                    : "border-2 border-muted text-muted-foreground"
                }`}
              >
                {step.id < currentStep ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <step.icon className="w-4 h-4" />
                )}
              </div>
              <span className="hidden sm:inline font-medium">{step.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Form content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <Card className="w-full max-w-lg">
          <Form {...form}>
            <form onSubmit={(e) => e.preventDefault()}>
              {currentStep === 1 && (
                <>
                  <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                    <CardDescription>
                      Tell us a bit about yourself to personalize your experience
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <FormField
                      control={form.control}
                      name="age"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Age</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="Enter your age"
                              data-testid="input-age"
                              value={field.value ?? ""}
                              onBlur={field.onBlur}
                              name={field.name}
                              ref={field.ref}
                              onChange={(e) => field.onChange(e.target.value === "" ? "" : parseInt(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="biologicalSex"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Biological Sex</FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              value={field.value}
                              className="flex gap-4"
                            >
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="male" id="male" data-testid="radio-male" />
                                <Label htmlFor="male">Male</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="female" id="female" data-testid="radio-female" />
                                <Label htmlFor="female">Female</Label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </>
              )}

              {currentStep === 2 && (
                <>
                  <CardHeader>
                    <CardTitle>Your Measurements</CardTitle>
                    <CardDescription>
                      We use this to calculate your calorie and macro targets
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="heightFt"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="flex items-center gap-2">
                              <Ruler className="w-4 h-4" />
                              Height (ft)
                            </FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="ft"
                              data-testid="input-height-ft"
                              value={field.value ?? ""}
                              onChange={(e) => field.onChange(e.target.value === "" ? "" : parseInt(e.target.value))}
                            />
                          </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="heightIn"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Inches</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="in"
                              min="0"
                              max="11"
                              data-testid="input-height-in"
                              value={field.value ?? 0}
                              onChange={(e) => field.onChange(e.target.value === "" ? 0 : parseInt(e.target.value))}
                            />
                          </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="weightLb"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2">
                            <Scale className="w-4 h-4" />
                            Weight (lb)
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.1"
                              placeholder="e.g., 160"
                              data-testid="input-weight-lb"
                              value={field.value ?? ""}
                              onChange={(e) => field.onChange(e.target.value === "" ? "" : parseFloat(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </>
              )}

              {currentStep === 3 && (
                <>
                  <CardHeader>
                    <CardTitle>Activity Level</CardTitle>
                    <CardDescription>
                      How active are you in your daily life?
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name="activityLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              value={field.value}
                              className="space-y-3"
                            >
                              {activityLevels.map((level) => (
                                <div
                                  key={level.value}
                                  className={`flex items-center space-x-3 p-4 rounded-md border cursor-pointer hover-elevate ${
                                    field.value === level.value ? "border-primary bg-accent" : ""
                                  }`}
                                  onClick={() => field.onChange(level.value)}
                                  data-testid={`radio-activity-${level.value}`}
                                >
                                  <RadioGroupItem value={level.value} id={level.value} />
                                  <div>
                                    <Label htmlFor={level.value} className="font-medium cursor-pointer">
                                      {level.label}
                                    </Label>
                                    <p className="text-sm text-muted-foreground">{level.description}</p>
                                  </div>
                                </div>
                              ))}
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </>
              )}

              {currentStep === 4 && (
                <>
                  <CardHeader>
                    <CardTitle>Your Primary Goal</CardTitle>
                    <CardDescription>
                      What would you like to achieve with fit1?
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name="primaryGoal"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              value={field.value}
                              className="space-y-3"
                            >
                              {goals.map((goal) => (
                                <div
                                  key={goal.value}
                                  className={`flex items-center space-x-3 p-4 rounded-md border cursor-pointer hover-elevate ${
                                    field.value === goal.value ? "border-primary bg-accent" : ""
                                  }`}
                                  onClick={() => field.onChange(goal.value)}
                                  data-testid={`radio-goal-${goal.value}`}
                                >
                                  <RadioGroupItem value={goal.value} id={goal.value} />
                                  <div>
                                    <Label htmlFor={goal.value} className="font-medium cursor-pointer">
                                      {goal.label}
                                    </Label>
                                    <p className="text-sm text-muted-foreground">{goal.description}</p>
                                  </div>
                                </div>
                              ))}
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </>
              )}

              {/* Navigation buttons */}
              <div className="flex justify-between p-6 pt-0 gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  data-testid="button-back"
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                {currentStep < steps.length ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    disabled={!canProceed()}
                    data-testid="button-next"
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={onSubmit}
                    disabled={!canProceed() || isSubmitting}
                    data-testid="button-complete-profile"
                  >
                    {isSubmitting ? "Saving..." : "Complete Profile"}
                    <Check className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            </form>
          </Form>
        </Card>
      </div>
    </div>
  );
}
