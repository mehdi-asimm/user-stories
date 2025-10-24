import React, { useMemo } from 'react';
// FIX: Changed import from non-existent 'User' to the 'User' type alias from types.ts
import { UserStory, Niche, User } from '../types';
import { BookOpenIcon, FolderIcon, TagIcon } from './icons';

interface DashboardProps {
  stories: UserStory[];
  niches: Niche[];
  users: User[];
  isLoading: boolean;
}

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode, color: string }> = ({ title, value, icon, color }) => (
    <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex items-center space-x-4">
        <div className={`p-3 rounded-full ${color}`}>
            {icon}
        </div>
        <div>
            <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wider">{title}</h3>
            <p className="text-3xl font-bold text-slate-800">{value}</p>
        </div>
    </div>
);

const CreatorLeaderboard: React.FC<{
    stories: UserStory[];
    niches: Niche[];
    users: User[];
}> = ({ stories, niches, users }) => {
    const userMap = useMemo(() => new Map(users.map(u => [u.id, u.email])), [users]);

    const top5NichesWithLeaders = useMemo(() => {
        const nicheCounts = new Map<number, number>();
        stories.forEach(story => {
            story.niches.forEach(niche => {
                nicheCounts.set(niche.id, (nicheCounts.get(niche.id) || 0) + 1);
            });
        });

        const sortedNiches = Array.from(nicheCounts.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);

        return sortedNiches.map(([nicheId, totalCount]) => {
            const nicheInfo = niches.find(n => n.id === nicheId);
            const storiesInNiche = stories.filter(s => s.niches.some(n => n.id === nicheId));

            const userCounts = new Map<string, number>();
            storiesInNiche.forEach(story => {
                userCounts.set(story.created_by, (userCounts.get(story.created_by) || 0) + 1);
            });
            
            const leaders = Array.from(userCounts.entries())
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(([userId, count]) => ({
                    email: userMap.get(userId) || 'Unknown User',
                    count
                }));

            return {
                nicheId,
                nicheName: nicheInfo?.name || 'Unknown Niche',
                totalCount,
                leaders
            };
        });
    }, [stories, niches, userMap]);

    if (top5NichesWithLeaders.length === 0) {
        return <p className="text-slate-500 text-center py-8">No story data available to display leaderboard.</p>
    }

    return (
        <div className="space-y-6">
            {top5NichesWithLeaders.map(({ nicheId, nicheName, totalCount, leaders }, index) => (
                <div key={nicheId}>
                    <div className="flex justify-between items-baseline mb-2">
                        <h3 className="font-bold text-slate-800 text-lg">{`${index + 1}. ${nicheName}`}</h3>
                        <p className="text-sm font-medium text-slate-500">{totalCount} total stories</p>
                    </div>
                    <ul className="bg-slate-50/50 p-3 rounded-md space-y-2 border border-slate-200/50">
                        {leaders.map((leader, leaderIndex) => (
                            <li key={leader.email} className="flex justify-between items-center text-sm">
                                <div className="flex items-center">
                                    <span className={`font-semibold ${leaderIndex === 0 ? 'text-indigo-600' : 'text-slate-600'}`}>{leader.email}</span>
                                </div>
                                <span className="font-bold text-slate-700">{leader.count}</span>
                            </li>
                        ))}
                         {leaders.length === 0 && <li className="text-center text-xs text-slate-400">No stories yet.</li>}
                    </ul>
                </div>
            ))}
        </div>
    );
};

const LoadingSkeleton: React.FC = () => (
    <div className="space-y-8 animate-pulse">
        <div className="h-10 bg-slate-200 rounded w-1/3"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-200 p-6 rounded-lg h-24"></div>
            <div className="bg-slate-200 p-6 rounded-lg h-24"></div>
            <div className="bg-slate-200 p-6 rounded-lg h-24"></div>
        </div>
        <div className="bg-slate-200 p-6 rounded-lg h-96"></div>
    </div>
);

const Dashboard: React.FC<DashboardProps> = ({ stories, niches, users, isLoading }) => {
  const totalTags = useMemo(() => {
    const uniqueTagIds = new Set<number>();
    stories.forEach(story => story.tags.forEach(tag => uniqueTagIds.add(tag.id)));
    return uniqueTagIds.size;
  }, [stories]);

  if (isLoading) {
      return <LoadingSkeleton />;
  }


  return (
    <div className="space-y-8 animate-fade-in">
      <h1 className="text-4xl font-bold text-slate-900">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Stories" value={stories.length} color="bg-indigo-100 text-indigo-600" icon={<BookOpenIcon className="w-6 h-6"/>} />
        <StatCard title="Total Niches" value={niches.length} color="bg-teal-100 text-teal-600" icon={<FolderIcon className="w-6 h-6"/>} />
        <StatCard title="Unique Tags Used" value={totalTags} color="bg-sky-100 text-sky-600" icon={<TagIcon className="w-6 h-6"/>} />
      </div>

      <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
         <h2 className="text-xl font-bold text-slate-800 mb-4">Creator Leaderboard</h2>
         <p className="text-sm text-slate-500 mb-6 -mt-2">Top contributors for the 5 most active niches.</p>
         <CreatorLeaderboard stories={stories} niches={niches} users={users} />
      </div>

       <style>{`
        @keyframes fade-in {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fade-in 0.4s ease-out forwards;
        }
    `}</style>
    </div>
  );
};

export default Dashboard;