# Git 使用指南

## 目录
- [基本概念](#基本概念)
- [初始设置](#初始设置)
- [日常工作流程](#日常工作流程)
- [分支管理](#分支管理)
- [查看和检查](#查看和检查)
- [撤销和恢复](#撤销和恢复)
- [远程仓库操作](#远程仓库操作)
- [常见场景](#常见场景)
- [最佳实践](#最佳实践)

---

## 基本概念

### Git的三个区域
- **工作区 (Working Directory)**: 你直接编辑文件的地方
- **暂存区 (Staging Area)**: 用`git add`添加的文件会到这里
- **仓库 (Repository)**: 用`git commit`提交后，修改会保存在这里

### 文件状态
- **未追踪 (Untracked)**: 新创建的文件，Git还不知道
- **已修改 (Modified)**: 文件被修改了，但还没add
- **已暂存 (Staged)**: 文件已add，等待commit
- **已提交 (Committed)**: 文件已commit到仓库

---

## 初始设置

### 配置用户信息
```bash
# 设置用户名和邮箱（全局）
git config --global user.name "Your Name"
git config --global user.email "your.email@sap.com"

# 查看配置
git config --list
```

### 初始化仓库
```bash
# 在现有目录中初始化Git仓库
cd /path/to/your/project
git init

# 克隆远程仓库
git clone https://github.com/username/repository.git
```

### 连接远程仓库
```bash
# 添加远程仓库
git remote add origin https://github.com/username/repository.git

# 查看远程仓库
git remote -v

# 修改远程仓库URL
git remote set-url origin https://new-url.git
```

---

## 日常工作流程

### 1. 查看当前状态
```bash
# 查看文件状态
git status

# 简洁输出
git status -s
```

### 2. 添加修改到暂存区
```bash
# 添加单个文件
git add filename.txt

# 添加多个文件
git add file1.txt file2.txt

# 添加所有修改的文件
git add .

# 添加所有修改和删除的文件（不包括新文件）
git add -u

# 添加所有变化（包括新文件、修改、删除）
git add -A
```

### 3. 提交修改
```bash
# 提交暂存区的文件
git commit -m "提交说明"

# 详细的多行提交说明
git commit -m "标题" -m "详细描述第一行" -m "详细描述第二行"

# 快捷方式：添加所有已追踪文件并提交
git commit -am "提交说明"

# 修改最后一次提交（追加修改或改提交信息）
git commit --amend -m "新的提交说明"
```

### 4. 推送到远程仓库
```bash
# 推送到远程仓库
git push origin branch-name

# 第一次推送时设置上游分支
git push -u origin branch-name

# 之后可以简写为
git push

# 强制推送（谨慎使用）
git push --force
```

### 5. 拉取远程更新
```bash
# 拉取并合并远程更新
git pull origin branch-name

# 拉取但不合并
git fetch origin

# 拉取所有远程分支
git fetch --all
```

---

## 分支管理

### 查看分支
```bash
# 查看本地分支
git branch

# 查看所有分支（包括远程）
git branch -a

# 查看当前分支
git branch --show-current

# 查看分支详细信息
git branch -v
```

### 创建分支
```bash
# 创建新分支
git branch feature-name

# 创建并切换到新分支
git checkout -b feature-name

# 基于某个commit创建分支
git checkout -b feature-name commit-id
```

### 切换分支
```bash
# 切换分支
git checkout branch-name

# 新版本命令（Git 2.23+）
git switch branch-name

# 切换到上一个分支
git checkout -
```

### 合并分支
```bash
# 将指定分支合并到当前分支
git merge branch-name

# 如果有冲突，解决后：
git add resolved-file.txt
git commit -m "Resolve merge conflict"

# 取消合并
git merge --abort
```

### 删除分支
```bash
# 删除本地分支
git branch -d branch-name

# 强制删除（有未合并的修改）
git branch -D branch-name

# 删除远程分支
git push origin --delete branch-name
```

### 重命名分支
```bash
# 重命名当前分支
git branch -m new-name

# 重命名其他分支
git branch -m old-name new-name
```

---

## 查看和检查

### 查看提交历史
```bash
# 查看提交历史
git log

# 简洁显示（一行）
git log --oneline

# 显示最近N条
git log -10

# 图形化显示分支历史
git log --oneline --graph --all

# 查看某个文件的历史
git log filename.txt

# 查看某人的提交
git log --author="Name"

# 查看某个时间段的提交
git log --since="2024-01-01" --until="2024-12-31"
```

### 查看修改内容
```bash
# 查看工作区的修改（未add）
git diff

# 查看暂存区的修改（已add未commit）
git diff --staged

# 比较两个分支
git diff branch1 branch2

# 查看某个文件的修改
git diff filename.txt

# 查看某次提交的内容
git show commit-id
```

### 查看文件
```bash
# 查看某个提交时的文件内容
git show commit-id:path/to/file.txt

# 列出某次提交修改的文件
git diff-tree --no-commit-id --name-only -r commit-id
```

---

## 撤销和恢复

### 撤销工作区的修改
```bash
# 撤销单个文件的修改（恢复到最后一次commit的状态）
git checkout -- filename.txt

# 新版本命令
git restore filename.txt

# 撤销所有文件的修改
git checkout .
```

### 撤销暂存区的文件
```bash
# 将文件从暂存区移除（保留修改）
git reset filename.txt

# 新版本命令
git restore --staged filename.txt

# 移除所有暂存的文件
git reset
```

### 撤销提交
```bash
# 撤销最后一次提交，保留修改在工作区
git reset --soft HEAD~1

# 撤销最后一次提交，保留修改但不在暂存区
git reset --mixed HEAD~1

# 撤销最后一次提交，完全删除修改（危险！）
git reset --hard HEAD~1

# 撤销到指定提交
git reset --hard commit-id
```

### 恢复删除的文件
```bash
# 恢复已删除的文件
git checkout -- deleted-file.txt

# 从某个提交恢复文件
git checkout commit-id -- path/to/file.txt
```

### 反转提交（创建新提交来撤销）
```bash
# 创建一个新提交来撤销某次提交（安全方式）
git revert commit-id

# 撤销最近的提交
git revert HEAD
```

---

## 远程仓库操作

### 查看远程仓库
```bash
# 查看远程仓库
git remote -v

# 查看远程仓库详细信息
git remote show origin
```

### 添加/修改远程仓库
```bash
# 添加远程仓库
git remote add origin https://github.com/user/repo.git

# 修改远程仓库URL
git remote set-url origin https://new-url.git

# 重命名远程仓库
git remote rename old-name new-name

# 删除远程仓库
git remote remove origin
```

### 同步远程分支
```bash
# 获取远程更新
git fetch origin

# 获取所有远程分支
git fetch --all

# 查看远程分支
git branch -r

# 拉取远程分支到本地
git checkout -b local-branch origin/remote-branch
```

---

## 常见场景

### 场景1：开始新功能开发
```bash
# 1. 确保在main分支
git checkout main

# 2. 拉取最新代码
git pull origin main

# 3. 创建功能分支
git checkout -b feature/new-feature

# 4. 进行开发...
# 修改文件

# 5. 提交更改
git add .
git commit -m "Add new feature"

# 6. 推送到远程
git push -u origin feature/new-feature
```

### 场景2：修复Bug
```bash
# 1. 从main分支创建bugfix分支
git checkout main
git pull origin main
git checkout -b bugfix/fix-issue-123

# 2. 修复bug并提交
git add .
git commit -m "Fix issue #123: description"

# 3. 推送
git push -u origin bugfix/fix-issue-123
```

### 场景3：合并功能到主分支
```bash
# 1. 切换到main分支
git checkout main

# 2. 拉取最新代码
git pull origin main

# 3. 合并功能分支
git merge feature/new-feature

# 4. 推送到远程
git push origin main

# 5. 删除功能分支（可选）
git branch -d feature/new-feature
git push origin --delete feature/new-feature
```

### 场景4：解决合并冲突
```bash
# 1. 尝试合并
git merge feature-branch

# 如果有冲突，会提示：
# CONFLICT (content): Merge conflict in filename.txt

# 2. 查看冲突文件
git status

# 3. 打开冲突文件，手动解决冲突
# 文件中会有类似这样的标记：
# <<<<<<< HEAD
# 当前分支的内容
# =======
# 要合并的分支的内容
# >>>>>>> feature-branch

# 4. 编辑文件，删除标记，保留想要的内容

# 5. 标记冲突已解决
git add resolved-file.txt

# 6. 完成合并
git commit -m "Resolve merge conflict"
```

### 场景5：暂存当前工作
```bash
# 保存当前工作状态（不提交）
git stash

# 查看stash列表
git stash list

# 恢复最近的stash
git stash pop

# 恢复指定的stash
git stash apply stash@{0}

# 删除stash
git stash drop stash@{0}

# 清空所有stash
git stash clear
```

### 场景6：查看谁修改了某行代码
```bash
# 查看文件每一行的最后修改者
git blame filename.txt

# 查看指定行范围
git blame -L 10,20 filename.txt
```

---

## 最佳实践

### 1. 提交信息规范
```bash
# 格式：<type>: <subject>

# 类型(type):
feat:     新功能
fix:      修复bug
docs:     文档修改
style:    代码格式修改（不影响代码运行）
refactor: 代码重构
test:     测试相关
chore:    构建过程或辅助工具的变动

# 示例：
git commit -m "feat: Add user authentication"
git commit -m "fix: Resolve login validation issue"
git commit -m "docs: Update README with setup instructions"
```

### 2. 分支命名规范
```bash
# 功能分支
feature/user-authentication
feature/payment-integration

# Bug修复分支
bugfix/login-error
hotfix/critical-security-issue

# 发布分支
release/v1.2.0

# 实验性分支
experiment/new-ui-design
```

### 3. 工作流建议
- **小步提交**: 频繁提交，每次提交一个独立的功能点
- **有意义的提交信息**: 让别人（包括未来的你）能看懂
- **定期推送**: 避免本地代码丢失
- **合并前测试**: 确保代码能正常运行
- **及时拉取**: 避免冲突累积

### 4. 不要做的事情
- ❌ 不要提交大文件（视频、压缩包等）
- ❌ 不要提交敏感信息（密码、密钥）
- ❌ 不要在公共分支上使用`git reset --hard`
- ❌ 不要频繁使用`--force`推送
- ❌ 不要提交编译产物和临时文件

### 5. .gitignore 使用
```bash
# 创建.gitignore文件，列出不需要追踪的文件
# 示例内容：

# 编译产物
*.o
*.pyc
__pycache__/
node_modules/
dist/
build/

# 系统文件
.DS_Store
Thumbs.db

# IDE文件
.vscode/
.idea/
*.swp

# 环境配置
.env
*.local

# 日志文件
*.log
logs/
```

---

## 快速参考卡

```bash
# 状态查看
git status              # 查看状态
git log --oneline -10   # 查看最近10条提交
git diff                # 查看修改

# 基本操作
git add .               # 添加所有修改
git commit -m "msg"     # 提交
git push                # 推送
git pull                # 拉取

# 分支操作
git branch              # 查看分支
git checkout -b name    # 创建并切换分支
git merge branch-name   # 合并分支
git branch -d name      # 删除分支

# 撤销操作
git checkout -- file    # 撤销工作区修改
git reset file          # 撤销暂存
git reset --soft HEAD~1 # 撤销提交（保留修改）

# 远程操作
git remote -v           # 查看远程仓库
git fetch origin        # 获取远程更新
git push origin branch  # 推送到远程分支
```

---

## 遇到问题？

### 常见错误处理

**1. 推送被拒绝 (rejected)**
```bash
# 原因：远程有新的提交
# 解决：先拉取再推送
git pull origin main
git push origin main
```

**2. 合并冲突 (conflict)**
```bash
# 解决方法见"场景4：解决合并冲突"
```

**3. 提交到错误的分支**
```bash
# 撤销最后一次提交，保留修改
git reset --soft HEAD~1
# 切换到正确的分支
git checkout correct-branch
# 重新提交
git add .
git commit -m "message"
```

**4. 忘记切换分支就开始修改**
```bash
# 暂存当前修改
git stash
# 切换到正确的分支
git checkout correct-branch
# 恢复修改
git stash pop
```

---

## 额外资源

- [Git官方文档](https://git-scm.com/doc)
- [Git可视化学习](https://learngitbranching.js.org/)
- [GitHub Guides](https://guides.github.com/)

---

**最后更新**: 2026-04-09
