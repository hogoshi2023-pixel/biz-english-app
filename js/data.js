/*
  示例课程内容数据。
  这里的单元标题、对话和练习句子都是占位示例,
  正式上线前需要替换成 HKUST 商务英语专项课(Coursera)已获授权的真实内容。
  每个 unit 的结构:
  {
    id: 唯一标识,
    title: 单元标题,
    skillTag: 练习类型标签(展示用),
    dialogue: AI 的引导语,
    sentence: 完整的目标句子(用于填空 + 语音跟读),
    blanks: [{ token: 句子中要挖空的词, hint: 提示 }]
  }
  practice.js 会根据 sentence 和 blanks 自动生成填空题和跟读题。
*/

window.APP_DATA = {
  courses: [
    {
      id: "mail",
      name: "商务邮件写作",
      level: "入门",
      icon: "fa-envelope",
      color: "primary",
      units: [
        {
          id: "mail-1",
          title: "Unit 1 · 邮件称呼与开场白",
          skillTag: "对话 + 词汇",
          dialogue: "先来看看正式邮件的开场怎么写,试着补全这句话。",
          sentence: "I am writing to follow up on our meeting last week.",
          blanks: [
            { token: "writing", hint: "现在分词,表示正在做的动作" },
            { token: "follow", hint: "follow up on 表示跟进某事" }
          ]
        },
        {
          id: "mail-2",
          title: "Unit 2 · 请求与确认信息",
          skillTag: "对话 + 填空",
          dialogue: "客户还没回复报价单,你需要礼貌地请求确认。",
          sentence: "Could you please confirm the delivery date at your earliest convenience?",
          blanks: [
            { token: "confirm", hint: "确认,常用商务动词" },
            { token: "convenience", hint: "at your earliest convenience 表示尽快" }
          ]
        },
        {
          id: "mail-3",
          title: "Unit 3 · 传达坏消息",
          skillTag: "对话 + 语音跟读",
          dialogue: "来读一遍这句话,尽量说得流利一点。",
          sentence: "We regret to inform you that the shipment will be delayed.",
          blanks: [
            { token: "regret", hint: "遗憾地,委婉表达坏消息的常用开头" },
            { token: "delayed", hint: "will be + 过去分词,被动语态" }
          ]
        },
        {
          id: "mail-4",
          title: "Unit 4 · 商务礼貌用语进阶",
          skillTag: "词汇 + 填空",
          dialogue: "内容待补充 —— 可替换为 HKUST 课程对应单元内容。",
          sentence: "We would appreciate your prompt attention to this matter.",
          blanks: [
            { token: "appreciate", hint: "礼貌表达感谢/请求" },
            { token: "prompt", hint: "迅速的" }
          ]
        },
        {
          id: "mail-5",
          title: "Unit 5 · 处理客户投诉邮件",
          skillTag: "对话 + 语音跟读",
          dialogue: "内容待补充 —— 可替换为 HKUST 课程对应单元内容。",
          sentence: "We sincerely apologize for the inconvenience this has caused.",
          blanks: [
            { token: "apologize", hint: "道歉的动词" },
            { token: "inconvenience", hint: "不便,常见商务名词" }
          ]
        },
        {
          id: "mail-6",
          title: "Unit 6 · 邮件跟进与结尾",
          skillTag: "内容待补充",
          dialogue: "内容待补充 —— 可替换为 HKUST 课程对应单元内容。",
          sentence: "Please do not hesitate to contact me if you have any questions.",
          blanks: [
            { token: "hesitate", hint: "犹豫" },
            { token: "contact", hint: "联系" }
          ]
        }
      ]
    },
    {
      id: "meeting",
      name: "会议英语",
      level: "进阶",
      icon: "fa-users",
      color: "warn",
      units: [
        {
          id: "meeting-1",
          title: "Unit 1 · 开场与议程说明",
          skillTag: "对话 + 语音跟读",
          dialogue: "会议开场,试着说出这句话。",
          sentence: "Let's go through today's agenda before we start.",
          blanks: [
            { token: "agenda", hint: "议程" },
            { token: "start", hint: "开始" }
          ]
        }
      ]
    },
    {
      id: "negotiation",
      name: "谈判技巧",
      level: "进阶",
      icon: "fa-handshake",
      color: "danger",
      units: [
        {
          id: "negotiation-1",
          title: "Unit 1 · 提出条件与让步",
          skillTag: "对话 + 语音跟读",
          dialogue: "谈判中提出让步条件,试着说出这句话。",
          sentence: "We are willing to offer a discount if you increase the order size.",
          blanks: [
            { token: "willing", hint: "愿意的" },
            { token: "discount", hint: "折扣" }
          ]
        }
      ]
    },
    {
      id: "chat",
      name: "日常职场沟通",
      level: "入门",
      icon: "fa-comment",
      color: "success",
      units: [
        {
          id: "chat-1",
          title: "Unit 1 · 茶水间闲聊",
          skillTag: "对话 + 语音跟读",
          dialogue: "轻松的职场闲聊,试着说出这句话。",
          sentence: "How was your weekend? Did you get up to anything fun?",
          blanks: [
            { token: "weekend", hint: "周末" },
            { token: "fun", hint: "有趣的" }
          ]
        }
      ]
    }
  ]
};
