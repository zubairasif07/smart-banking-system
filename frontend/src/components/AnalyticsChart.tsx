import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Line, Doughnut, Bar } from 'react-chartjs-2'

ChartJS.register(ArcElement, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend)

interface AnalyticsChartProps {
  type: 'line' | 'doughnut' | 'bar'
  data: any
  title: string
}

const AnalyticsChart = ({ type, data, title }: AnalyticsChartProps) => {
  return (
    <div className="rounded-3xl border border-slate-800/70 bg-slate-900/80 p-5 shadow-glass">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <h3 className="text-xl font-semibold text-white">Insights</h3>
        </div>
      </div>
      <div className="h-72 w-full">
        {type === 'line' ? (
          <Line data={data} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
        ) : type === 'bar' ? (
          <Bar data={data} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
        ) : (
          <Doughnut data={data} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#cbd5e1' } } } }} />
        )}
      </div>
    </div>
  )
}

export default AnalyticsChart
