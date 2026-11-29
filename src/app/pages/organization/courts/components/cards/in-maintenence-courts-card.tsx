import { PolarAngleAxis, RadialBar, RadialBarChart } from 'recharts'
import { Card, CardContent } from '@/components/ui/card'
import { type ChartConfig, ChartContainer } from '@/components/ui/chart'

const color = '#c42361'

const chartConfig = {
	capacity: {
		label: 'Capacity',
		color,
	},
} satisfies ChartConfig

export function InMaintenenceCourtsCard({ amount, total }: { amount: number; total: number }) {
	const data = {
		name: 'In maintenance',
		capacity: total ? Math.round((amount / total) * 100) : 0,
		current: amount,
		allowed: total,
		fill: color,
	}

	return (
		<Card className="p-4">
			<CardContent className="p-0 flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
				<div className="relative flex items-center justify-center">
					<ChartContainer config={chartConfig} className="h-20 w-20">
						<RadialBarChart
							data={[data]}
							innerRadius="70%"
							outerRadius="95%"
							barSize={6}
							startAngle={90}
							endAngle={-270}
						>
							<PolarAngleAxis
								type="number"
								domain={[0, 100]}
								angleAxisId={0}
								tick={false}
								axisLine={false}
							/>
							<RadialBar
								dataKey="capacity"
								background
								cornerRadius={10}
								fill="var(--primary)"
								angleAxisId={0}
							/>
						</RadialBarChart>
					</ChartContainer>
					<div className="absolute inset-0 flex items-center justify-center">
						<span className="text-base font-medium text-foreground">{data.capacity}%</span>
					</div>
				</div>
				<div className="min-w-0 text-center sm:text-left">
					<dt className="text-sm font-medium text-foreground">{data.name}</dt>
					<dd className="text-sm text-muted-foreground">
						{data.current} of {data.allowed} registered
					</dd>
				</div>
			</CardContent>
		</Card>
	)
}
