"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useSelector } from "react-redux"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Gift, Award, Star, Zap, ChevronRight, CheckCircle, Clock, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import type { RootState } from "@/redux/store"
import {
    DailyLoginRewardApiError,
    dailyLoginRewardService,
    type DailyLoginRewardStatus,
} from "@/services/rewards/dailyLoginRewardService"
import { toast } from "sonner"

gsap.registerPlugin(ScrollTrigger)

const rewards = [
    {
        title: "Daily Login Bonus",
        description: "Earn 10 XP daily just for checking in.",
        icon: <Gift className="w-8 h-8 text-purple-400" />,
        color: "from-purple-500/20 to-indigo-500/20",
        border: "group-hover:border-purple-500/50",
    },
    {
        title: "Trading Milestones",
        description: "Unlock exclusive badges by reaching trade volume goals.",
        icon: <Award className="w-8 h-8 text-blue-400" />,
        color: "from-blue-500/20 to-cyan-500/20",
        border: "group-hover:border-blue-500/50",
    },
    {
        title: "Community Quests",
        description: "Participate in governance and events to win tokens.",
        icon: <Star className="w-8 h-8 text-yellow-400" />,
        color: "from-yellow-500/20 to-orange-500/20",
        border: "group-hover:border-yellow-500/50",
    },
    {
        title: "Membership Program",
        description: "Unlock member-only perks and premium ecosystem benefits.",
        icon: <Zap className="w-8 h-8 text-pink-400" />,
        color: "from-pink-500/20 to-rose-500/20",
        border: "group-hover:border-pink-500/50",
    },
]

export default function RewardsSection() {
    const sectionRef = useRef<HTMLElement>(null)
    const cardsRef = useRef<HTMLDivElement>(null)
    const router = useRouter()
    const { isAuthenticated, user, token } = useSelector((state: RootState) => state.userAuth)
    const [dailyRewardOpen, setDailyRewardOpen] = useState(false)
    const [dailyRewardStatus, setDailyRewardStatus] = useState<DailyLoginRewardStatus | null>(null)
    const [dailyRewardLoading, setDailyRewardLoading] = useState(false)
    const [dailyRewardClaiming, setDailyRewardClaiming] = useState(false)
    const [dailyRewardError, setDailyRewardError] = useState<string | null>(null)

    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(
                ".reward-card",
                { y: 50, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.8,
                    stagger: 0.2,
                    scrollTrigger: {
                        trigger: cardsRef.current,
                        start: "top 80%",
                        toggleActions: "play none none reverse",
                    },
                }
            )

            gsap.fromTo(
                ".reward-header",
                { y: 30, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.8,
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 80%",
                    },
                }
            )
        }, sectionRef)

        return () => ctx.revert()
    }, [])

    const getRewardAuth = () => {
        if (!isAuthenticated || !user || !token) {
            return null
        }

        return {
            token,
            userId: user._id,
            walletAddress: user.walletAddress,
        }
    }

    const redirectToLogin = () => {
        router.push("/user/login?redirect=/")
    }

    const loadDailyRewardStatus = async () => {
        const auth = getRewardAuth()

        if (!auth) {
            redirectToLogin()
            return
        }

        try {
            setDailyRewardLoading(true)
            setDailyRewardError(null)
            const status = await dailyLoginRewardService.getDailyLoginRewardStatus(auth)
            setDailyRewardStatus(status)
            setDailyRewardOpen(true)
        } catch (error) {
            if (error instanceof DailyLoginRewardApiError && error.status === 401) {
                redirectToLogin()
                return
            }

            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to load daily login reward"
            setDailyRewardError(message)
            setDailyRewardOpen(true)
        } finally {
            setDailyRewardLoading(false)
        }
    }

    const handleDailyRewardClick = () => {
        void loadDailyRewardStatus()
    }

    const handleDailyRewardClaim = async () => {
        const auth = getRewardAuth()

        if (!auth) {
            redirectToLogin()
            return
        }

        try {
            setDailyRewardClaiming(true)
            setDailyRewardError(null)
            const result = await dailyLoginRewardService.claimDailyLoginReward(auth)
            const today = new Date().toISOString().slice(0, 10)

            setDailyRewardStatus({
                eligible: false,
                lastClaimDate: today,
                rewardAmount: result.rewardAmount,
            })
            toast.success(result.message)
        } catch (error) {
            if (error instanceof DailyLoginRewardApiError) {
                if (error.status === 401) {
                    redirectToLogin()
                    return
                }

                if (error.status === 409) {
                    toast.error(error.message)
                    await loadDailyRewardStatus()
                    return
                }
            }

            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to claim daily login reward"
            setDailyRewardError(message)
            toast.error(message)
        } finally {
            setDailyRewardClaiming(false)
        }
    }

    return (
        <section ref={sectionRef} className="py-24 px-4 sm:px-6 lg:px-8 bg-black relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-purple-900/10 to-transparent pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-1/3 h-full bg-gradient-to-r from-blue-900/10 to-transparent pointer-events-none" />

            <div className="max-w-7xl mx-auto relative z-10">
                <div className="text-center mb-16 reward-header">
                    <h2 className="text-4xl lg:text-5xl font-bold mb-6 text-white">
                        Unlock <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Premium Rewards</span>
                    </h2>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        Level up your Web3 journey. Complete quests, trade assets, and earn exclusive perks in the Zelario ecosystem.
                    </p>
                </div>

                <div ref={cardsRef} className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {rewards.map((reward, index) => (
                        <Card
                            key={index}
                            role={index === 0 ? "button" : undefined}
                            tabIndex={index === 0 ? 0 : undefined}
                            onClick={index === 0 ? handleDailyRewardClick : undefined}
                            onKeyDown={
                                index === 0
                                    ? (event) => {
                                        if (event.key === "Enter" || event.key === " ") {
                                            event.preventDefault()
                                            handleDailyRewardClick()
                                        }
                                    }
                                    : undefined
                            }
                            className={`reward-card group bg-gray-900/50 backdrop-blur-sm border-gray-800 transition-all duration-300 hover:transform hover:-translate-y-2 hover:shadow-2xl ${reward.border} ${index === 0 ? "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400" : ""}`}
                        >
                            <CardContent className="p-6 h-full flex flex-col items-center text-center relative overflow-hidden">
                                <div className={`absolute inset-0 bg-gradient-to-br ${reward.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                                <div className="relative z-10 bg-gray-900 p-4 rounded-full mb-6 group-hover:bg-gray-800 transition-colors">
                                    {reward.icon}
                                </div>

                                <h3 className="relative z-10 text-xl font-bold text-white mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-300">
                                    {reward.title}
                                </h3>

                                <p className="relative z-10 text-gray-400 text-sm leading-relaxed">
                                    {reward.description}
                                </p>

                                {index === 0 && (
                                    <Badge className="relative z-10 mt-5 bg-purple-500/10 text-purple-200 border border-purple-500/30">
                                        {dailyRewardLoading ? "Checking..." : "Claim daily"}
                                    </Badge>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="text-center reward-header opacity-0">
                    <Button
                        size="lg"
                        className="group bg-white text-black hover:bg-gray-200 font-semibold px-8 py-6 rounded-full text-lg"
                    >
                        Start Earning
                        <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                </div>
            </div>

            <Dialog open={dailyRewardOpen} onOpenChange={setDailyRewardOpen}>
                <DialogContent className="border-white/10 bg-slate-950 text-white sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-3 text-white">
                            <Gift className="h-5 w-5 text-purple-300" />
                            Daily Login Bonus
                        </DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Check your eligibility and claim today&apos;s premium reward.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-5">
                        {dailyRewardLoading ? (
                            <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-4 text-slate-300">
                                <Loader2 className="h-5 w-5 animate-spin text-purple-300" />
                                Loading reward status...
                            </div>
                        ) : dailyRewardStatus ? (
                            <div className="rounded-lg border border-white/10 bg-white/5 p-5 text-center">
                                {dailyRewardStatus.eligible ? (
                                    <Clock className="mx-auto mb-4 h-12 w-12 text-purple-300" />
                                ) : (
                                    <CheckCircle className="mx-auto mb-4 h-12 w-12 text-green-400" />
                                )}

                                <h3 className="mb-2 text-xl font-semibold text-white">
                                    {dailyRewardStatus.eligible
                                        ? "Reward Ready"
                                        : "Reward Claimed Today"}
                                </h3>
                                <p className="text-sm text-slate-400">
                                    {dailyRewardStatus.eligible
                                        ? `Claim ${dailyRewardStatus.rewardAmount} points for today's login.`
                                        : "Come back tomorrow for your next daily login bonus."}
                                </p>

                                <div className="mt-5 grid grid-cols-2 gap-3 text-left">
                                    <div className="rounded-md border border-white/10 bg-black/30 p-3">
                                        <p className="text-xs text-slate-500">Reward</p>
                                        <p className="text-lg font-semibold text-white">
                                            {dailyRewardStatus.rewardAmount}
                                        </p>
                                    </div>
                                    <div className="rounded-md border border-white/10 bg-black/30 p-3">
                                        <p className="text-xs text-slate-500">Last claim</p>
                                        <p className="text-sm font-medium text-white">
                                            {dailyRewardStatus.lastClaimDate ?? "Not claimed"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : null}

                        {dailyRewardError && (
                            <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
                                {dailyRewardError}
                            </div>
                        )}

                        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDailyRewardOpen(false)}
                                className="border-white/10 bg-transparent text-white hover:bg-white/10 hover:text-white"
                            >
                                Close
                            </Button>
                            <Button
                                type="button"
                                disabled={
                                    dailyRewardLoading ||
                                    dailyRewardClaiming ||
                                    !dailyRewardStatus?.eligible
                                }
                                onClick={handleDailyRewardClaim}
                                className="bg-white text-black hover:bg-slate-200"
                            >
                                {dailyRewardClaiming && (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                )}
                                {dailyRewardStatus?.eligible
                                    ? `Claim ${dailyRewardStatus.rewardAmount} points`
                                    : "Already claimed"}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </section>
    )
}
