import { openDB } from 'idb';
import type { IConfig, IGroup } from '@/entities/config';

const DB_NAME = 'ConfigAppDB';
const STORE = 'items';

type TreeNode = IGroup | IConfig;

interface IDBRoot {
  id: 'root';
  tree: TreeNode[];
}

export const db = await openDB(DB_NAME, 1, {
  upgrade(db) {
    if (!db.objectStoreNames.contains(STORE)) {
      db.createObjectStore(STORE, { keyPath: 'id' });
    }
  },
});

// Сохраняет всё дерево (массив корневых групп/конфигов)
export const saveTree = async (tree: TreeNode[]) =>
  db.put(STORE, { id: 'root', tree: JSON.parse(JSON.stringify(tree)) } as IDBRoot);

// Загружает всё дерево
export const getTree = async (): Promise<TreeNode[]> => {
  const root = (await db.get(STORE, 'root')) as IDBRoot | undefined;
  return root?.tree ?? [];
};
