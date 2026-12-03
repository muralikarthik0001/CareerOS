import React, { useState } from 'react';
import { CheckCircle2, Gift, Info, Sparkles } from 'lucide-react';
import { REWARD_CATALOGUE } from '../data/rewards';
import { useCareerOS } from '../context/CareerOSContext';
import { RewardItem } from '../types';

export const RewardsPage: React.FC = () => {
  const { state, redeemReward, notify } = useCareerOS();
  const [pendingReward, setPendingReward] = useState<RewardItem | null>(null);

  const handleConfirmRedeem = () => {
    if (!pendingReward) return;
    const res = redeemReward(pendingReward);
    if (!res.ok && res.reason) {
      notify(res.reason, 'warning');
    }
    setPendingReward(null);
  };

  return (
    <div className="space-y-7 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#153D36]">
            Demo Rewards Marketplace
          </p>
          <h1 className="font-serif text-3xl font-semibold mt-1">Rewards</h1>
          <p className="text-sm text-[#5C615A] mt-1">
            Spend points earned from genuine learning challenges and study sessions.
          </p>
        </div>

        <div className="bg-[#153D36] text-[#F8F6EF] px-5 py-3 rounded-2xl flex items-center gap-3">
          <Sparkles className="w-5 h-5 text-[#C78368]" />
          <div>
            <p className="text-[11px] text-[#A8B7A0] uppercase tracking-wider">Available Balance</p>
            <p className="text-lg font-semibold">{state.gamification.pointsBalance} Points</p>
          </div>
        </div>
      </div>

      {/* Demo Inventory Disclaimer */}
      <div className="bg-[#E9E2D5]/55 border border-[#D9CFC0] rounded-2xl px-4 py-3 text-xs text-[#5C615A] flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#153D36] shrink-0 mt-0.5" />
        <span>
          <strong>Demonstration Catalogue:</strong> All items and redemptions below are demonstration
          data to showcase point validation, duplicate prevention, and redemption history. No real
          merchandise is shipped.
        </span>
      </div>

      {/* Confirmation Dialog */}
      {pendingReward && (
        <div className="fixed inset-0 z-50 bg-[#252824]/45 flex items-center justify-center p-4">
          <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-serif text-xl font-semibold">Confirm Demo Redemption</h3>
            <p className="text-sm text-[#5C615A]">
              Redeem <strong>{pendingReward.title}</strong> for{' '}
              <strong>{pendingReward.pointsCost} points</strong>?
            </p>
            <p className="text-xs text-[#5C615A] bg-[#E9E2D5]/60 p-3 rounded-xl">
              {pendingReward.demoStockNote}
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                onClick={() => setPendingReward(null)}
                className="px-4 py-2 rounded-xl border border-[#D9CFC0] text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRedeem}
                className="px-4 py-2 rounded-xl bg-[#153D36] text-[#F8F6EF] text-xs font-medium cursor-pointer"
              >
                Confirm Demo Redeem
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Catalogue Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {REWARD_CATALOGUE.map((item) => {
          const alreadyRedeemed = state.gamification.redemptions.some(
            (r) => r.rewardId === item.id
          );
          const canAfford = state.gamification.pointsBalance >= item.pointsCost;

          return (
            <div
              key={item.id}
              className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-5 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E9E2D5] text-[#252824] font-medium">
                    {item.category}
                  </span>
                  {item.badgeTag && (
                    <span className="text-[11px] font-semibold text-[#C78368]">
                      {item.badgeTag}
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-lg font-semibold">{item.title}</h3>
                <p className="text-xs text-[#5C615A] mt-1.5 leading-relaxed">{item.description}</p>
                <p className="text-[11px] text-[#5C615A] italic mt-2">{item.demoStockNote}</p>
              </div>

              <div className="pt-3 border-t border-[#D9CFC0]/80 flex items-center justify-between">
                <span className="text-sm font-semibold text-[#153D36]">{item.pointsCost} pts</span>
                {alreadyRedeemed ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#153D36]">
                    <CheckCircle2 className="w-4 h-4" /> Demo Redeemed
                  </span>
                ) : (
                  <button
                    onClick={() => setPendingReward(item)}
                    disabled={!canAfford}
                    className="inline-flex items-center gap-1.5 text-xs font-medium px-3.5 py-2 rounded-xl bg-[#153D36] text-[#F8F6EF] disabled:opacity-45 hover:bg-[#1F534A] cursor-pointer"
                  >
                    <Gift className="w-3.5 h-3.5" />
                    {canAfford ? 'Redeem' : `Need ${item.pointsCost - state.gamification.pointsBalance} more`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Redemption History */}
      <div className="bg-[#F8F6EF] border border-[#D9CFC0] rounded-2xl p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold">Demo Redemption History</h2>
        {state.gamification.redemptions.length === 0 ? (
          <p className="text-xs text-[#5C615A]">No demo rewards redeemed yet.</p>
        ) : (
          <div className="space-y-2.5">
            {state.gamification.redemptions.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#E9E2D5]/45 border border-[#D9CFC0] text-xs"
              >
                <div>
                  <p className="font-medium text-[#252824]">{r.rewardTitle}</p>
                  <p className="text-[11px] text-[#5C615A]">
                    {new Date(r.redeemedAt).toLocaleDateString()} · {r.status}
                  </p>
                </div>
                <span className="font-semibold text-[#C78368]">-{r.pointsSpent} pts</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

