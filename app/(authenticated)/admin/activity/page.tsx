import { getAdminActivityLog } from "@/actions/admin";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function AdminActivityPage() {
  const activities = await getAdminActivityLog();

  const getActionBadgeVariant = (action: string) => {
    if (action.includes("viewed")) return "secondary";
    if (action.includes("created")) return "default";
    if (action.includes("deleted")) return "destructive";
    if (action.includes("updated")) return "outline";
    return "secondary";
  };

  const formatAction = (action: string) => {
    return action
      .split("_")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Admin Activity Log</h1>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          Last 100 Activities
        </Badge>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Admin</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Target User</TableHead>
              <TableHead>Metadata</TableHead>
              <TableHead>Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activities.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                  No admin activities recorded yet
                </TableCell>
              </TableRow>
            ) : (
              activities.map((activity) => (
                <TableRow key={activity.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">
                        {activity.adminEmail}
                      </p>
                      <p className="text-xs text-gray-500">
                        {activity.adminUserId.substring(0, 8)}...
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getActionBadgeVariant(activity.action)}>
                      {formatAction(activity.action)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {activity.targetUserId ? (
                      <span className="font-mono text-xs">
                        {activity.targetUserId.substring(0, 12)}...
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm">
                    {activity.metadata ? (
                      <span className="font-mono text-xs text-gray-600">
                        {JSON.stringify(activity.metadata).substring(0, 30)}...
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm">
                    {formatDistanceToNow(new Date(activity.createdAt), {
                      addSuffix: true,
                    })}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}