import { Package, Truck, CreditCard, Check } from 'lucide-react';

export type CheckoutStep = 'shipping' | 'delivery' | 'payment';

interface CheckoutStepperProps {
  currentStep: CheckoutStep;
}

function CheckoutStepper({ currentStep }: CheckoutStepperProps) {
  const steps: { id: CheckoutStep; label: string; icon: any }[] = [
    { id: 'shipping', label: 'Shipping', icon: Package },
    { id: 'delivery', label: 'Delivery', icon: Truck },
    { id: 'payment', label: 'Payment', icon: CreditCard },
  ];

  const getStepIndex = (step: CheckoutStep) => {
    switch (step) {
      case 'shipping': return 0;
      case 'delivery': return 1;
      case 'payment': return 2;
    }
  };

  const currentIndex = getStepIndex(currentStep);

  return (
    <div className="pt-2 pb-6 max-w-sm mx-auto">
      <div className="relative flex items-center justify-between">
        {/* Background Connecting Line */}
        <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-0.5 bg-slate-200 -z-10" />
        
        {/* Active Progress Line Width */}
        <div 
          className="absolute left-0 top-1/2 transform -translate-y-1/2 h-0.5 bg-slate-900 -z-10 transition-all duration-300"
          style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={step.id} className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shadow transition-all ${
                  isCompleted
                    ? 'bg-emerald-600 text-white'
                    : isCurrent
                    ? 'bg-slate-900 text-white ring-4 ring-slate-100'
                    : 'bg-white border-2 border-slate-300 text-slate-400'
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              </div>
              <span
                className={`text-[11px] font-semibold mt-2 ${
                  isCurrent || isCompleted ? 'text-slate-900' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CheckoutStepper;