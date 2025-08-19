import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Navigation() {
  const [location] = useLocation();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: userStats = {} } = useQuery({
    queryKey: ["/api/stats"],
    retry: false,
  });

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Navigate to search results
      window.location.href = `/qa-practice?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const isActive = (path: string) => {
    return location === path;
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    return ((firstName?.[0] || '') + (lastName?.[0] || '')).toUpperCase();
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0">
              <Link href="/">
                <h1 className="text-xl font-bold text-primary cursor-pointer" data-testid="link-home">
                  <i className="fas fa-cloud text-blue-500 mr-2"></i>
                  SF Interview Prep
                </h1>
              </Link>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <Link href="/">
                  <a className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/') 
                      ? 'bg-primary text-white' 
                      : 'text-gray-700 hover:text-primary'
                  }`} data-testid="link-dashboard">
                    Dashboard
                  </a>
                </Link>
                <Link href="/qa-practice">
                  <a className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/qa-practice') 
                      ? 'bg-primary text-white' 
                      : 'text-gray-700 hover:text-primary'
                  }`} data-testid="link-qa-practice">
                    Q&A Practice
                  </a>
                </Link>
                <Link href="/coding-challenges">
                  <a className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/coding-challenges') 
                      ? 'bg-primary text-white' 
                      : 'text-gray-700 hover:text-primary'
                  }`} data-testid="link-coding-challenges">
                    Coding Challenges
                  </a>
                </Link>
                <Link href="/progress">
                  <a className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/progress') 
                      ? 'bg-primary text-white' 
                      : 'text-gray-700 hover:text-primary'
                  }`} data-testid="link-progress">
                    Progress
                  </a>
                </Link>
                {(user as any)?.role === 'admin' && (
                  <Link href="/admin">
                    <a className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive('/admin') 
                        ? 'bg-primary text-white' 
                        : 'text-gray-700 hover:text-primary'
                    }`} data-testid="link-admin">
                      <i className="fas fa-cog mr-1"></i>Admin
                    </a>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="hidden lg:block">
              <form onSubmit={handleSearch} className="relative">
                <Input
                  type="search"
                  placeholder="Search questions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64 pl-10"
                  data-testid="input-search"
                />
                <i className="fas fa-search absolute left-3 top-3 text-gray-400"></i>
              </form>
            </div>
            
            {/* Notifications */}
            <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
              <i className="fas fa-bell text-lg"></i>
              <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-400"></span>
            </Button>
            
            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <div className="flex items-center space-x-3 cursor-pointer" data-testid="button-user-menu">
                  <div className="hidden md:block text-right">
                    <p className="text-sm font-medium text-gray-900" data-testid="text-user-name">
                      {(user as any)?.firstName} {(user as any)?.lastName}
                    </p>
                    <p className="text-xs text-gray-500" data-testid="text-user-xp">
                      {((userStats as any)?.totalXP as number) || 0} XP
                    </p>
                  </div>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={(user as any)?.profileImageUrl} alt="Profile" />
                    <AvatarFallback className="bg-primary text-white text-xs font-medium">
                      {getInitials((user as any)?.firstName, (user as any)?.lastName)}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem>
                  <i className="fas fa-user mr-2"></i>
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <i className="fas fa-cog mr-2"></i>
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <i className="fas fa-bookmark mr-2"></i>
                  Bookmarks
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} data-testid="button-logout">
                  <i className="fas fa-sign-out-alt mr-2"></i>
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            
            {/* Mobile menu button */}
            <Button variant="ghost" size="icon" className="md:hidden" data-testid="button-mobile-menu">
              <i className="fas fa-bars"></i>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
