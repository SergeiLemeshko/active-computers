export interface IConfig {
  id: string;
  name: string;
  columns: string[];
  type: 'config';
}

export interface IGroup {
  id: string;
  name: string;
  children: Array<IGroup | IConfig>;
  type: 'group';
}

// Тип для элементов дерева
export type TreeItem = IGroup | IConfig;
