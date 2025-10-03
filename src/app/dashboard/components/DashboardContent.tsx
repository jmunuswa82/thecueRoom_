
'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  MicVocal,
  Newspaper,
  Play,
  Users,
  ChevronRight,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import AINewsSpotlight from './AINewsSpotlight.client';


const quickActions = [
  {
    title: 'AI Cover Art',
    href: '/ai/cover-art',
    icon: MicVocal,
    image:
      'https://images.unsplash.com/photo-1596952896222-0f5ad38e5af0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw4fHxhYnN0cmFjdCUyMHBhaW50aW5nfGVufDB8fHx8MTc1OTQyNTQxNnww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  {
    title: 'AI Meme',
    href: '/meme-generator',
    icon: Play,
    image:
      'https://images.unsplash.com/photo-1612282131240-6e878907d0f6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxMHx8ZnVubnklMjB0ZXh0fGVufDB8fHx8MTc1OTUwMTM3OXww&ixlib=rb-4.1.0&q=80&w=1080',
  },
  {
    title: 'AI EPK Generator',
    href: '/ai/epk',
    icon: Newspaper,
    image:
      'https://images.unsplash.com/photo-1620456019966-1f161688c339?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxMHx8YXVkaW8lMjBlcXVpcG1lbnR8ZW58MHx8fHwxNzU5NTAxMzc4fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
  {
    title: 'Community Forum',
    href: '/community',
    icon: Users,
    image:
      'https://images.unsplash.com/photo-1631025276172-ed04db772377?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxMHx8Y29tbXVuaXR5JTIwbmVvbiUyMHNpZ258ZW58MHx8fHwxNzU5NTAxMzc4fDA&ixlib=rb-4.1.0&q=80&w=1080',
  },
];

const communityActivity = [
  {
    name: 'Ava Martinez',
    action: 'Shared a new cover art pack',
    time: '2h ago',
    avatar: 'https://picsum.photos/seed/avatar1/40/40',
  },
  {
    name: 'Liam Chen',
    action: 'Posted: Tips for viral meme formats',
    time: '5h ago',
    avatar: 'https://picsum.photos/seed/avatar2/40/40',
  },
  {
    name: 'Noah Patel',
    action: 'Got 120 upvotes on EPK design',
    time: '1d ago',
    avatar: 'https://picsum.photos/seed/avatar3/40/40',
  },
];

interface DashboardContentProps {
  displayName?: string | null;
}

export default function DashboardContent({ displayName }: DashboardContentProps) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">
          Welcome back, <span className="text-secondary">{displayName || 'Artist'}</span>
        </h1>
        <p className="text-muted-foreground">
          Here&apos;s a quick overview of your activity
        </p>
      </div>

      <div className="grid gap-6">
        <AINewsSpotlight />
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Quick actions</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <Link href={action.href} key={action.title}>
              <Card className="group overflow-hidden">
                <div className="relative h-40">
                  <Image
                    src={action.image}
                    alt={action.title}
                    fill
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 25vw, 20vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute top-4 left-4 text-white font-semibold">
                    Start
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold">{action.title}</h3>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">
              Latest from the community
            </h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/community">
                View all <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="space-y-4">
            {communityActivity.map((item) => (
              <Card key={item.name} className="p-4 flex items-center gap-4">
                <Image
                  src={item.avatar}
                  alt={item.name}
                  width={40}
                  height={40}
                  className="rounded-full"
                />
                <div className="flex-1">
                  <p className="font-medium">
                    {item.name}{' '}
                    <span className="text-muted-foreground font-normal">
                      {item.action}
                    </span>
                  </p>
                </div>
                <div className="text-sm text-muted-foreground">{item.time}</div>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">Weekly curated music</h2>
          <Card>
            <CardContent className="p-4 flex items-center gap-4">
              <Image
                src="https://images.unsplash.com/photo-1596385447162-ac514c8db85c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxMHx8dmlueWwlMjByZWNvcmRzfGVufDB8fHx8MTc1OTQwNzY0Nnww&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Playlist"
                width={100}
                height={100}
                className="rounded-lg"
              />
              <div className="flex-1">
                <h3 className="font-semibold">Indie Spotlight</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  20 fresh tracks handpicked by our curators
                </p>
                <div className="flex items-center">
                    <div className="flex -space-x-2">
                        <Image src="https://picsum.photos/seed/c1/24/24" alt="curator 1" width={24} height={24} className="rounded-full border-2 border-card"/>
                        <Image src="https://picsum.photos/seed/c2/24/24" alt="curator 2" width={24} height={24} className="rounded-full border-2 border-card"/>
                        <Image src="https://picsum.photos/seed/c3/24/24" alt="curator 3" width={24} height={24} className="rounded-full border-2 border-card"/>
                    </div>
                   <Button variant="ghost" size="sm" className="ml-auto">
                     <Play className="mr-2 h-4 w-4" /> Play
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
