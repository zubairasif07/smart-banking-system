interface PasswordStrengthMeterProps {
  password: string
}

const PasswordStrengthMeter = ({ password }: PasswordStrengthMeterProps) => {
  const strength = [
    { label: 'Weak', color: 'bg-rose-500', threshold: 2 },
    { label: 'Fair', color: 'bg-amber-400', threshold: 4 },
    { label: 'Strong', color: 'bg-sky-400', threshold: 6 },
    { label: 'Secure', color: 'bg-emerald-400', threshold: 8 },
  ].find(item => password.length < item.threshold) ?? { label: 'Secure', color: 'bg-emerald-400' }

  return (
    <div className="space-y-2 text-sm">
      <div className="flex items-center gap-3">
        <span className={`inline-flex h-2.5 w-2.5 rounded-full ${strength.color}`} />
        <span className="text-slate-300">Password strength: {strength.label}</span>
      </div>
      <div className="h-2 rounded-full bg-slate-800/80">
        <div className={`h-full rounded-full ${strength.color}`} style={{ width: `${Math.min(password.length * 10, 100)}%` }} />
      </div>
    </div>
  )
}

export default PasswordStrengthMeter
