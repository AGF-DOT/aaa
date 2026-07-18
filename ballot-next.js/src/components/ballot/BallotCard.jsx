import { Vote, Users, TrendingUp, Coins, Sparkles } from 'lucide-react';
import { Card, CardBody } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { formatAddress } from '../../lib/helpers';
import { VOTING_TYPE_LABEL } from '../../lib/web3/contracts';

export function BallotCard({ ballot, votingType, onClick }) {
  const totalVotes = ballot.proposals?.reduce((sum, p) => sum + p.voteCount, 0) || 0;
  
  const getVotingTypeBadge = () => {
    const label = VOTING_TYPE_LABEL[votingType] || 'Unknown';
    let variant = 'outline';
    
    switch (votingType) {
      case 1: // ERC20
        return <Badge variant="secondary" className="flex items-center gap-1"><Coins className="w-3 h-3" />{label}</Badge>;
      case 2: // ERC721
        return <Badge variant="outline" className="flex items-center gap-1"><Sparkles className="w-3 h-3" />{label}</Badge>;
      case 3: // ERC20_ERC721
        return <Badge className="flex items-center gap-1"><Coins className="w-3 h-3" />{label}</Badge>;
      default: // STANDARD
        return <Badge variant="ghost">{label}</Badge>;
    }
  };
  
  return (
    <Card hover onClick={onClick} className="h-full">
      <CardBody className="space-y-4">
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
            {ballot.description}
          </h3>
          <Badge variant="primary">
            {ballot.proposals?.length || 0} Proposals
          </Badge>
        </div>
        
        <div className="flex items-center gap-2">
          {getVotingTypeBadge()}
        </div>
        
        <p className="text-sm text-gray-500">
          Created by: {formatAddress(ballot.creator)}
        </p>
        
        <div className="flex items-center gap-6 pt-2 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <Vote className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-600">{totalVotes} votes</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-600">{ballot.proposals?.length || 0} options</span>
          </div>
        </div>
        
        {ballot.winner && (
          <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
            <TrendingUp className="w-4 h-4 text-green-500" />
            <span className="text-sm text-gray-600">
              Leading: {ballot.winner.name}
            </span>
          </div>
        )}
      </CardBody>
    </Card>
  );
}