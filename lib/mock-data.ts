import { Card, Expense, WeeklySpendPoint } from "./types";

export const mockBalance = {
  total_expense: 55569,
};

export const mockCard: Card = {
  id: "card-1",
  label: "AFN",
  holder_name: "Alien Pixels",
  last4: "4502",
  balance: 54502,
  gradient_from: "#FF4FA3",
  gradient_to: "#7B4FE0",
};

export const mockWeeklySpend: WeeklySpendPoint[] = [
  { day: "Mo", total: 18 },
  { day: "Tu", total: 32 },
  { day: "We", total: 40 },
  { day: "Th", total: 24 },
  { day: "Fr", total: 34 },
  { day: "Sa", total: 12 },
  { day: "Su", total: 22 },
];

export const mockLatestActivity: Expense[] = [
  {
    id: "e1",
    title: "Office Security Card",
    amount: -500,
    status: "successful",
    type: "expense",
    occurred_at: "2026-08-18",
    category: {
      id: "c1",
      name: "Security",
      icon: "faShieldHalved",
      color: "#7B4FE0",
      kind: "expense",
    },
  },
  {
    id: "e2",
    title: "Office Security Card",
    amount: -200,
    status: "successful",
    type: "expense",
    occurred_at: "2026-08-18",
    category: {
      id: "c2",
      name: "Security",
      icon: "faShieldHalved",
      color: "#F6A623",
      kind: "expense",
    },
  },
  {
    id: "e3",
    title: "Office Security Card",
    amount: -300,
    status: "successful",
    type: "expense",
    occurred_at: "2026-08-17",
    category: {
      id: "c3",
      name: "Security",
      icon: "faShieldHalved",
      color: "#7B4FE0",
      kind: "expense",
    },
  },
  {
    id: "e4",
    title: "Office Security Card",
    amount: -550,
    status: "successful",
    type: "expense",
    occurred_at: "2026-08-17",
    category: {
      id: "c4",
      name: "Security",
      icon: "faShieldHalved",
      color: "#FF4FA3",
      kind: "expense",
    },
  },
  {
    id: "e5",
    title: "Office Security Card",
    amount: -360,
    status: "successful",
    type: "expense",
    occurred_at: "2026-08-17",
    category: {
      id: "c5",
      name: "Security",
      icon: "faShieldHalved",
      color: "#F65C5C",
      kind: "expense",
    },
  },
];

export const mockLastMonth: Expense[] = [
  {
    id: "m1",
    title: "Home Electricity Bill",
    amount: 540,
    status: "successful",
    type: "expense",
    occurred_at: "2026-07-27",
    category: {
      id: "cat-home",
      name: "Home",
      icon: "faHouse",
      color: "#F65C5C",
      kind: "expense",
    },
  },
  {
    id: "m2",
    title: "Festival Shopping",
    amount: 540,
    status: "successful",
    type: "expense",
    occurred_at: "2026-07-27",
    category: {
      id: "cat-shop",
      name: "Shopping",
      icon: "faBagShopping",
      color: "#FF4FA3",
      kind: "expense",
    },
  },
  {
    id: "m3",
    title: "Car Services",
    amount: 540,
    status: "successful",
    type: "expense",
    occurred_at: "2026-07-27",
    category: {
      id: "cat-car",
      name: "Travel",
      icon: "faCar",
      color: "#17C989",
      kind: "expense",
    },
  },
];

export const quickActions = [
  { name: "Home", icon: "faHouse", color: "#F65C5C" },
  { name: "Gas", icon: "faGasPump", color: "#7B4FE0" },
  { name: "Security", icon: "faShieldHalved", color: "#F6A623" },
  { name: "Videos", icon: "faVideo", color: "#3DB6E8" },
  { name: "Games", icon: "faGamepad", color: "#F6A623" },
  { name: "Papers", icon: "faFileLines", color: "#17C989" },
  { name: "Shops", icon: "faBagShopping", color: "#FF4FA3" },
  { name: "Travel", icon: "faPlane", color: "#7B4FE0" },
  { name: "Service", icon: "faScrewdriverWrench", color: "#17C989" },
];

// Sources used when logging income — separate list since "Home"/"Gas" etc.
// don't make sense for money coming in.
export const incomeSources = [
  { name: "Salary", icon: "faMoneyBillWave", color: "#17C989" },
  { name: "Freelance", icon: "faBriefcase", color: "#7B4FE0" },
  { name: "Business", icon: "faChartLine", color: "#F6A623" },
  { name: "Gift", icon: "faGift", color: "#FF4FA3" },
  { name: "Investment", icon: "faPiggyBank", color: "#3DB6E8" },
  { name: "Other", icon: "faHandHoldingDollar", color: "#F65C5C" },
];
