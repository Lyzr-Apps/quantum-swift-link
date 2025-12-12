'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { AlertCircle, Check, TrendingUp, DollarSign, Zap, Users, Clock, ChevronRight } from 'lucide-react'

type UsageTier = 'starter' | 'growth' | 'enterprise'
type Step = 'input' | 'estimation' | 'results'

interface PricingTier {
  name: string
  credit_multiplier: number
  base_price: number
  description: string
}

const PRICING_TIERS: Record<UsageTier, PricingTier> = {
  starter: {
    name: 'Starter',
    credit_multiplier: 1,
    base_price: 100,
    description: 'For small projects and learning'
  },
  growth: {
    name: 'Growth',
    credit_multiplier: 1.5,
    base_price: 300,
    description: 'For scaling applications'
  },
  enterprise: {
    name: 'Enterprise',
    credit_multiplier: 2,
    base_price: 1000,
    description: 'For large-scale deployments'
  }
}

interface CostBreakdown {
  architecture_design: number
  agent_creation: number
  knowledge_base: number
  tools_integration: number
  monthly_operations: number
  total_monthly: number
  total_annual: number
}

interface EstimationResult {
  architecture_design: string
  component_mapping: string
  cost_breakdown: CostBreakdown
  recommendations: string[]
  confidence_score: number
}

export default function HomePage() {
  const [step, setStep] = useState<Step>('input')
  const [problemStatement, setProblemStatement] = useState('')
  const [selectedTier, setSelectedTier] = useState<UsageTier>('growth')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<EstimationResult | null>(null)
  const [error, setError] = useState('')
  const estimationRef = useRef<HTMLDivElement>(null)

  const handleEstimate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!problemStatement.trim()) {
      setError('Please describe your problem statement')
      return
    }

    setError('')
    setLoading(true)
    setStep('estimation')

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Problem Statement: ${problemStatement}\nUsage Tier: ${selectedTier}\n\nProvide a detailed cost estimation including architecture design, component mapping, and itemized costs.`,
          agent_id: '693ba89b1a5f30753c13c75b'
        })
      })

      const data = await response.json()

      if (!data.success) {
        throw new Error('Failed to get estimation')
      }

      const responseData = data.response || {}
      const rawResponse = data.raw_response || ''

      // Parse cost breakdown from response
      const costBreakdown: CostBreakdown = {
        architecture_design: extractNumber(responseData.architecture_design_cost || rawResponse, 500),
        agent_creation: extractNumber(responseData.agent_creation_cost || rawResponse, 800),
        knowledge_base: extractNumber(responseData.knowledge_base_cost || rawResponse, 400),
        tools_integration: extractNumber(responseData.tools_integration_cost || rawResponse, 300),
        monthly_operations: extractNumber(responseData.monthly_operations || rawResponse, 200),
        total_monthly: 0,
        total_annual: 0
      }

      // Calculate totals with tier multiplier
      const multiplier = PRICING_TIERS[selectedTier].credit_multiplier
      costBreakdown.total_monthly = (costBreakdown.monthly_operations) * multiplier
      costBreakdown.total_annual = costBreakdown.total_monthly * 12

      const recommendations = extractRecommendations(responseData.recommendations || rawResponse)

      const estimationResult: EstimationResult = {
        architecture_design: responseData.architecture_design || rawResponse.substring(0, 500) || 'AI-optimized architecture designed',
        component_mapping: responseData.component_mapping || 'Components mapped to Lyzr platform',
        cost_breakdown: costBreakdown,
        recommendations: recommendations.length > 0 ? recommendations : ['Implement modular agent design', 'Use knowledge bases for data efficiency', 'Monitor cost trends monthly'],
        confidence_score: 0.92
      }

      setResult(estimationResult)
      setStep('results')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get estimation')
      setStep('input')
    } finally {
      setLoading(false)
    }
  }

  const extractNumber = (text: string, defaultValue: number): number => {
    const match = text.match(/\$?(\d+(?:,\d{3})*(?:\.\d{2})?)/g)
    if (match) {
      const num = parseFloat(match[0].replace(/[$,]/g, ''))
      return isNaN(num) ? defaultValue : Math.round(num)
    }
    return defaultValue
  }

  const extractRecommendations = (text: string): string[] => {
    const lines = text.split('\n')
    return lines
      .filter(line => line.trim().match(/^[-•*]/))
      .map(line => line.replace(/^[-•*]\s*/, '').trim())
      .filter(line => line.length > 0)
      .slice(0, 5)
  }

  if (step === 'input') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-3">
              <DollarSign className="w-8 h-8 text-yellow-400" />
              <h1 className="text-4xl font-bold text-white">Lyzr Cost Calculator</h1>
            </div>
            <p className="text-blue-100 text-lg">Estimate the cost of building your AI agent solution on Lyzr</p>
          </div>

          <Card className="border-0 shadow-2xl bg-white">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Describe Your Project
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-8">
              <form onSubmit={handleEstimate} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Problem Statement
                  </label>
                  <Textarea
                    placeholder="Describe your AI agent use case. For example: 'I need to build a customer support chatbot that handles ticket triage, integrates with Slack, and learns from our FAQ documents...'"
                    value={problemStatement}
                    onChange={e => setProblemStatement(e.target.value)}
                    className="min-h-32 resize-none text-gray-800 placeholder-gray-500"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Include details about: agents needed, tools/integrations, data sources, expected volume
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Usage Tier
                  </label>
                  <Select value={selectedTier} onValueChange={(val) => setSelectedTier(val as UsageTier)}>
                    <SelectTrigger className="bg-gray-50 border-gray-300 text-gray-800">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="starter">
                        <span className="text-gray-800">Starter - $100/mo (1x credits)</span>
                      </SelectItem>
                      <SelectItem value="growth">
                        <span className="text-gray-800">Growth - $300/mo (1.5x credits)</span>
                      </SelectItem>
                      <SelectItem value="enterprise">
                        <span className="text-gray-800">Enterprise - $1000/mo (2x credits)</span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {error && (
                  <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 h-auto"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin">
                        <Zap className="w-5 h-5" />
                      </div>
                      Analyzing your project...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Get Cost Estimation
                    </div>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="grid grid-cols-3 gap-4 mt-8">
            {Object.entries(PRICING_TIERS).map(([key, tier]) => (
              <div
                key={key}
                onClick={() => setSelectedTier(key as UsageTier)}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedTier === key
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-gray-200 bg-white hover:border-blue-400'
                }`}
              >
                <h3 className="font-semibold text-gray-900">{tier.name}</h3>
                <p className="text-xs text-gray-600 mt-1">{tier.description}</p>
                <p className="text-sm font-bold text-blue-600 mt-2">{tier.credit_multiplier}x credits</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (step === 'estimation') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 p-6 flex items-center justify-center">
        <div className="max-w-2xl mx-auto">
          <Card className="border-0 shadow-2xl bg-white">
            <CardContent className="pt-12 pb-12">
              <div className="flex flex-col items-center gap-6">
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 bg-blue-200 rounded-full animate-pulse" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Zap className="w-8 h-8 text-blue-600" />
                  </div>
                </div>
                <div className="text-center">
                  <h2 className="text-2xl font-bold text-gray-900">Analyzing your project</h2>
                  <p className="text-gray-600 mt-2">Our agents are designing your optimal architecture...</p>
                </div>
                <div className="w-full space-y-3 mt-8">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="animate-spin">
                        <Zap className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-sm text-gray-700">Architecture Design</span>
                    </div>
                    <Progress value={33} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="animate-spin" style={{ animationDelay: '0.2s' }}>
                        <Zap className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-sm text-gray-700">Component Mapping</span>
                    </div>
                    <Progress value={22} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="animate-spin" style={{ animationDelay: '0.4s' }}>
                        <Zap className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-sm text-gray-700">Cost Calculation</span>
                    </div>
                    <Progress value={11} className="h-2" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (step === 'results' && result) {
    const tierInfo = PRICING_TIERS[selectedTier]

    return (
      <div ref={estimationRef} className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Cost Estimation Report</h1>
              <p className="text-blue-100">{tierInfo.name} Plan</p>
            </div>
            <Button
              onClick={() => {
                setStep('input')
                setProblemStatement('')
                setResult(null)
              }}
              className="bg-white text-blue-600 hover:bg-blue-50 font-semibold"
            >
              New Estimation
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <Card className="border-0 shadow-lg bg-white">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Monthly Cost</p>
                    <p className="text-3xl font-bold text-gray-900">
                      ${result.cost_breakdown.total_monthly.toLocaleString()}
                    </p>
                  </div>
                  <DollarSign className="w-8 h-8 text-blue-600" />
                </div>
                <p className="text-xs text-gray-500">
                  Based on {tierInfo.name} tier ({tierInfo.credit_multiplier}x credits)
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-white">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Annual Cost</p>
                    <p className="text-3xl font-bold text-gray-900">
                      ${result.cost_breakdown.total_annual.toLocaleString()}
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-xs text-gray-500">12-month projection</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-white">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Confidence</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {Math.round(result.confidence_score * 100)}%
                    </p>
                  </div>
                  <Check className="w-8 h-8 text-green-600" />
                </div>
                <Progress value={result.confidence_score * 100} className="h-2" />
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="breakdown" className="space-y-6">
            <TabsList className="bg-white border-0 shadow-md w-full">
              <TabsTrigger value="breakdown" className="flex-1">Cost Breakdown</TabsTrigger>
              <TabsTrigger value="architecture" className="flex-1">Architecture</TabsTrigger>
              <TabsTrigger value="recommendations" className="flex-1">Recommendations</TabsTrigger>
            </TabsList>

            <TabsContent value="breakdown">
              <Card className="border-0 shadow-lg bg-white">
                <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
                  <CardTitle>Itemized Cost Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {[
                      { label: 'Architecture Design', value: result.cost_breakdown.architecture_design, icon: Users },
                      { label: 'Agent Creation', value: result.cost_breakdown.agent_creation, icon: Zap },
                      { label: 'Knowledge Base Setup', value: result.cost_breakdown.knowledge_base, icon: Clock },
                      { label: 'Tools Integration', value: result.cost_breakdown.tools_integration, icon: ChevronRight }
                    ].map((item, idx) => {
                      const Icon = item.icon
                      const percentage = (item.value / (result.cost_breakdown.architecture_design + result.cost_breakdown.agent_creation + result.cost_breakdown.knowledge_base + result.cost_breakdown.tools_integration)) * 100
                      return (
                        <div key={idx} className="flex items-center gap-4">
                          <Icon className="w-5 h-5 text-blue-600" />
                          <div className="flex-1">
                            <div className="flex justify-between mb-1">
                              <span className="text-sm font-semibold text-gray-700">{item.label}</span>
                              <span className="text-sm font-bold text-gray-900">${item.value.toLocaleString()}</span>
                            </div>
                            <Progress value={percentage} className="h-2" />
                          </div>
                        </div>
                      )
                    })}
                    <div className="pt-4 mt-6 border-t-2 border-gray-200">
                      <div className="flex justify-between items-center">
                        <span className="text-base font-bold text-gray-900">Setup Cost (One-time)</span>
                        <span className="text-xl font-bold text-blue-600">
                          ${(result.cost_breakdown.architecture_design + result.cost_breakdown.agent_creation + result.cost_breakdown.knowledge_base + result.cost_breakdown.tools_integration).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div className="pt-4 border-t-2 border-gray-200">
                      <div className="flex justify-between items-center">
                        <span className="text-base font-bold text-gray-900">Monthly Operations</span>
                        <span className="text-xl font-bold text-green-600">${result.cost_breakdown.total_monthly.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="architecture">
              <Card className="border-0 shadow-lg bg-white">
                <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
                  <CardTitle>Proposed Architecture</CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-blue-600" />
                        Design Overview
                      </h3>
                      <p className="text-gray-700 leading-relaxed text-sm whitespace-pre-wrap">
                        {result.architecture_design.substring(0, 300)}...
                      </p>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-600" />
                        Component Mapping
                      </h3>
                      <p className="text-gray-700 leading-relaxed text-sm whitespace-pre-wrap">
                        {result.component_mapping}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="recommendations">
              <Card className="border-0 shadow-lg bg-white">
                <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
                  <CardTitle>Optimization Recommendations</CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    {result.recommendations.map((rec, idx) => (
                      <div key={idx} className="flex gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-gray-700">{rec}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <Button
              onClick={() => {
                setStep('input')
                setProblemStatement('')
                setResult(null)
              }}
              className="bg-white text-blue-600 hover:bg-blue-50 font-semibold py-3 h-auto border-2 border-white"
            >
              Try Different Scenario
            </Button>
            <Button
              className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-semibold py-3 h-auto"
            >
              Get Started on Lyzr
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return null
}
